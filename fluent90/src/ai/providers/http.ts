/**
 * Shared fetch helper for the AI providers.
 *
 * Security: error messages are fixed templates. Nothing from the request (URL,
 * headers, API key) or from the server's response body is ever copied into an
 * error, so a key can never leak into a notice, a stored attempt or a log.
 */

export const AI_TIMEOUT_MS = 60_000

export type AiErrorKind = 'timeout' | 'network' | 'rate-limit' | 'auth' | 'http' | 'invalid' | 'config'

export class AiError extends Error {
  readonly kind: AiErrorKind
  /** Rate limit: how long the server asked us to wait (Retry-After), if it said. */
  readonly retryAfterMs?: number
  constructor(message: string, kind: AiErrorKind, retryAfterMs?: number) {
    super(message)
    this.name = 'AiError'
    this.kind = kind
    this.retryAfterMs = retryAfterMs
  }
}

/** Retry-After as milliseconds: delta-seconds or an HTTP date; undefined if absent or unreadable. */
export function parseRetryAfter(value: string | null, now = Date.now()): number | undefined {
  if (!value) return undefined
  const v = value.trim()
  if (/^\d+(\.\d+)?$/.test(v)) return Number(v) * 1000
  const at = Date.parse(v)
  return Number.isNaN(at) ? undefined : Math.max(0, at - now)
}

export type RequestOptions = {
  /** Shown in messages, e.g. "Gemini". */
  service: string
  /** Replaces the generic message when the server cannot be reached at all. */
  networkHint?: string
  /** Replaces the generic message for specific HTTP statuses. */
  statusHints?: Partial<Record<number, string>>
}

/** fetch → parsed JSON, aborted after AI_TIMEOUT_MS (including reading the body). */
export async function requestJson(url: string, init: RequestInit, opts: RequestOptions): Promise<unknown> {
  const text = await request(url, init, opts, (res) => res.text())
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new AiError(`${opts.service} sent a response that is not JSON`, 'invalid')
  }
}

/** fetch → the response body as a Blob (e.g. audio), with the same timeout and error messages as requestJson. */
export function requestBlob(url: string, init: RequestInit, opts: RequestOptions): Promise<Blob> {
  return request(url, init, opts, (res) => res.blob())
}

async function request<T>(url: string, init: RequestInit, opts: RequestOptions, read: (res: Response) => Promise<T>): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS)
  const { service } = opts
  try {
    let res: Response
    try {
      res = await fetch(url, { ...init, signal: controller.signal })
    } catch (e) {
      throw fetchError(e, controller.signal.aborted, opts)
    }
    if (!res.ok) {
      const hint = opts.statusHints?.[res.status]
      if (hint) throw new AiError(hint, 'http')
      if (res.status === 429)
        throw new AiError(
          `${service} rate limit reached — wait a minute and try again`,
          'rate-limit',
          parseRetryAfter(res.headers.get('Retry-After')),
        )
      if (res.status === 401 || res.status === 403)
        throw new AiError(`${service} rejected the request — check your API key in Settings`, 'auth')
      throw new AiError(`${service} returned HTTP ${res.status}`, 'http')
    }
    try {
      return await read(res)
    } catch (e) {
      throw fetchError(e, controller.signal.aborted, opts)
    }
  } finally {
    clearTimeout(timer)
  }
}

function fetchError(e: unknown, aborted: boolean, opts: RequestOptions): AiError {
  if (aborted || (e instanceof DOMException && e.name === 'AbortError'))
    return new AiError(`${opts.service} timed out after ${AI_TIMEOUT_MS / 1000} s`, 'timeout')
  if (e instanceof TypeError) return new AiError(opts.networkHint ?? `could not reach ${opts.service}`, 'network')
  return new AiError(`${opts.service} request failed`, 'network')
}

/** Safe property access on unknown JSON. */
export function pick(v: unknown, ...path: (string | number)[]): unknown {
  let cur = v
  for (const p of path) {
    if (cur === null || typeof cur !== 'object') return undefined
    cur = (cur as Record<string | number, unknown>)[p]
  }
  return cur
}

/** Base64 of a Blob, in chunks so long recordings do not overflow the call stack. */
export async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

/** "audio/webm;codecs=opus" → "audio/webm"; empty → "audio/webm" (what MediaRecorder gives in Chrome). */
export function audioMime(blob: Blob): string {
  return blob.type.split(';')[0].trim() || 'audio/webm'
}

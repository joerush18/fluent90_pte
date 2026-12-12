import type { Attempt } from '../domain/types'
import { getDb } from './db'
import type { MockSession } from './mockSessions'

/** Recordings are intentionally excluded from backups. */
export async function exportBackup(): Promise<Blob> {
  const db = await getDb()
  const attempts: Attempt[] = await db.getAll('attempts')
  const mockSessions: MockSession[] = await db.getAll('mockSessions')
  return new Blob([JSON.stringify({ version: 1, attempts, mockSessions })], {
    type: 'application/json',
  })
}

export async function importBackup(file: File): Promise<{ attempts: number }> {
  let data: { version?: unknown; attempts?: unknown; mockSessions?: unknown }
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('Invalid backup file: not valid JSON.')
  }
  if (!data || typeof data !== 'object' || data.version !== 1) {
    throw new Error(`Unsupported backup version: ${String(data?.version)}. Expected version 1.`)
  }
  if (!Array.isArray(data.attempts)) throw new Error('Invalid backup: "attempts" must be an array.')
  if (!Array.isArray(data.mockSessions)) {
    throw new Error('Invalid backup: "mockSessions" must be an array.')
  }
  const attempts = data.attempts as unknown[]
  const sessions = data.mockSessions as unknown[]
  attempts.forEach((a, i) => {
    if (!isAttempt(a)) throw new Error(`Invalid backup: attempts[${i}] is malformed.`)
  })
  sessions.forEach((s, i) => {
    if (!isSession(s)) throw new Error(`Invalid backup: mockSessions[${i}] is malformed.`)
  })
  const db = await getDb()
  const tx = db.transaction(['attempts', 'mockSessions'], 'readwrite')
  for (const a of attempts) tx.objectStore('attempts').put(a)
  for (const s of sessions) tx.objectStore('mockSessions').put(s)
  await tx.done
  return { attempts: attempts.length }
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function isAttempt(v: unknown): boolean {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    typeof v.createdAt === 'number' &&
    typeof v.type === 'string' &&
    typeof v.mode === 'string' &&
    typeof v.questionId === 'string' &&
    isObj(v.result) &&
    (v.auto === undefined || v.auto === true)
  )
}

function isSession(v: unknown): boolean {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    Array.isArray(v.itemIds) &&
    v.itemIds.every((x) => typeof x === 'string') &&
    typeof v.currentIndex === 'number' &&
    typeof v.startedAt === 'number'
  )
}

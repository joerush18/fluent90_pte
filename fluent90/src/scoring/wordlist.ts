/**
 * English word list for the basic spelling check (~275k words, British and
 * American spellings). It is large, so it is imported dynamically: Vite puts it
 * in its own chunk that loads only when a writing answer is first scored.
 */
let cache: Promise<ReadonlySet<string>> | null = null

export function loadWordList(): Promise<ReadonlySet<string>> {
  cache ??= import('an-array-of-english-words')
    .then((m) => new Set(m.default.map((w) => w.toLowerCase())) as ReadonlySet<string>)
    .catch((e: unknown) => {
      cache = null // allow a retry, e.g. after a network blip
      throw e
    })
  return cache
}

/** Lowercase, trim, strip leading and trailing punctuation. */
export function normalizeWord(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
}

/** Split on whitespace; word indices (e.g. for HIW) are positions in this array. */
export function tokenize(s: string): string[] {
  return s.split(/\s+/).filter(Boolean)
}

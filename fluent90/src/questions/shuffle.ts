/** FNV-1a 32-bit hash of a string. */
function hash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** mulberry32: small, fast seeded PRNG returning floats in [0, 1). */
function rng(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A deterministic permutation of 0..n-1 for a seed (e.g. a question id), so
 * display order is stable across renders and sessions.
 */
export function seededPermutation(n: number, seed: string): number[] {
  const order = [...Array(n).keys()]
  const next = rng(hash(seed))
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/** Like seededPermutation, but never the identity (for n > 1). */
export function derangedOrder(n: number, seed: string): number[] {
  const order = seededPermutation(n, seed)
  const solved = order.every((v, i) => v === i)
  // Rotating the identity by one is never the identity.
  return solved && n > 1 ? [...order.slice(1), order[0]] : order
}

/** Applies seededPermutation to a list. */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  return seededPermutation(items.length, seed).map((i) => items[i])
}

import { getQuestions } from '../content'
import { blueprintFor, type MockKind } from './blueprint'

function shuffled<T>(items: T[], rng: () => number): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Picks the questions for a mock test: types in blueprint (exam) order, questions
 * within a type in random order. Unseen questions come first; seen ones fill in when
 * a type runs short, and `reused` counts them.
 */
export function assembleMock(
  kind: MockKind,
  seenIds: Set<string>,
  rng: () => number = Math.random,
): { itemIds: string[]; reused: number } {
  const itemIds: string[] = []
  let reused = 0
  for (const block of blueprintFor(kind)) {
    for (const [type, count] of block.items) {
      const ids = getQuestions(type).map((q) => q.id)
      const fresh = shuffled(ids.filter((id) => !seenIds.has(id)), rng)
      const seen = shuffled(ids.filter((id) => seenIds.has(id)), rng)
      const picked = [...fresh, ...seen].slice(0, count)
      reused += Math.max(0, picked.length - fresh.length)
      itemIds.push(...picked)
    }
  }
  return { itemIds, reused }
}

import { reorderParagraphs } from '../content/reading/reorderParagraphs'
import { derangedOrder, seededPermutation } from './shuffle'

describe('seeded shuffle', () => {
  it('is a stable permutation for a given seed', () => {
    const a = seededPermutation(6, 'q-1')
    expect(seededPermutation(6, 'q-1')).toEqual(a)
    expect([...a].sort()).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('varies with the seed', () => {
    const seen = new Set(['a', 'b', 'c', 'd', 'e', 'f'].map((s) => seededPermutation(5, s).join()))
    expect(seen.size).toBeGreaterThan(1)
  })

  it('reorder display order is never already correct', () => {
    for (const q of reorderParagraphs) {
      const order = derangedOrder(q.paragraphs.length, q.id)
      expect(order).not.toEqual(q.paragraphs.map((_, i) => i))
    }
    for (let n = 2; n < 7; n++) {
      for (let s = 0; s < 50; s++) {
        expect(derangedOrder(n, `seed-${s}`)).not.toEqual([...Array(n).keys()])
      }
    }
  })
})

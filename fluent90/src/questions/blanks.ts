/** Splits a passage with {{n}} markers into text runs and blank indices. */
export function splitBlanks(passage: string): (string | number)[] {
  return passage.split(/\{\{(\d+)\}\}/).map((part, i) => (i % 2 === 1 ? Number(part) : part))
}

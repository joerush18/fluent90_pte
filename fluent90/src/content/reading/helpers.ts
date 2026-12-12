/** Builds a blank; the correct answer is slotted into a deterministic, varied position. */
export function blank(answer: string, ...distractors: string[]): { options: string[]; answer: string } {
  const pos = (answer.length + distractors.length) % (distractors.length + 1)
  const options = [...distractors]
  options.splice(pos, 0, answer)
  return { options, answer }
}

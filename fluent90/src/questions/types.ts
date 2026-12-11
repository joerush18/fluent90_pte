import type { Question } from '../domain/types'

export type QuestionViewProps<Q extends Question = Question> = {
  question: Q
  /** Mock-exam rules (no replays, no skipping prep). */
  strict: boolean
  onSubmit: (response: unknown) => void
  /** Locks every input, e.g. after submit. */
  disabled: boolean
}

import type { Question } from '../domain/types'

export type QuestionViewProps<Q extends Question = Question> = {
  question: Q
  /** Mock-exam rules (no replays, no skipping prep). */
  strict: boolean
  /** Speaking views also pass the user's recording, which the runner stores with the attempt. */
  onSubmit: (response: unknown, recording?: Blob) => void
  /** Leave the question without answering (e.g. no microphone). */
  onSkip?: () => void
  /** Locks every input, e.g. after submit. */
  disabled: boolean
}

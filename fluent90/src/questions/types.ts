import type { Question } from '../domain/types'

export type QuestionViewProps<Q extends Question = Question> = {
  question: Q
  /** Mock-exam rules: no replays, no skipping prep, no Try again, and no Submit button of the view's own. */
  strict: boolean
  /**
   * Mock exam: each time this changes to a new value the view submits its current
   * response at once (speaking: stops recording and submits what was captured).
   * A view submits at most once however often it changes.
   */
  submitSignal?: number
  /** Speaking views also pass the user's recording, which the runner stores with the attempt. */
  onSubmit: (response: unknown, recording?: Blob) => void
  /** Leave the question without answering (e.g. no microphone). */
  onSkip?: () => void
  /** Locks every input, e.g. after submit. */
  disabled: boolean
}

export type Section = 'speaking-writing' | 'reading' | 'listening'
export type Skill = 'speaking' | 'writing' | 'reading' | 'listening'

export type QuestionTypeId =
  | 'read-aloud'
  | 'repeat-sentence'
  | 'describe-image'
  | 'retell-lecture'
  | 'answer-short-question'
  | 'summarize-group-discussion'
  | 'respond-to-situation'
  | 'summarize-written-text'
  | 'write-essay'
  | 'rw-fill-blanks'
  | 'reading-mc-multiple'
  | 'reorder-paragraphs'
  | 'reading-fill-blanks'
  | 'reading-mc-single'
  | 'summarize-spoken-text'
  | 'listening-mc-multiple'
  | 'listening-fill-blanks'
  | 'highlight-correct-summary'
  | 'listening-mc-single'
  | 'select-missing-word'
  | 'highlight-incorrect-words'
  | 'write-from-dictation'

export type QuestionBase = { id: string; type: QuestionTypeId; difficulty: 1 | 2 | 3 }

export type { Question } from '../content/schema'

export type ProviderId = 'none' | 'ollama' | 'gemini' | 'groq' | 'openai' | 'anthropic'

export type CriterionScore = {
  key: string
  label: string
  score: number
  max: number
  feedback?: string
}

export type ScoreResult = {
  method: 'exact' | 'basic' | 'ai'
  criteria: CriterionScore[]
  total: number
  max: number
  notice?: string
  /** Overall comment from the AI examiner. */
  feedback?: string
  modelAnswer?: string
  transcript?: string
}

export type Attempt = {
  id: string
  questionId: string
  type: QuestionTypeId
  mode: 'practice' | 'mock'
  mockSessionId?: string
  /**
   * Mock exam: saved as soon as the answer is given, before scoring finishes; `result` is a
   * placeholder until then. listAttempts() leaves these out unless asked.
   */
  pending?: true
  /**
   * Mock exam: recorded empty by the app (section time-out, skip, scoring failure), not answered by the
   * user. Counts as 0 in the mock's report; left out of practice stats and the dashboard.
   */
  auto?: true
  response: unknown
  result: ScoreResult
  provider: ProviderId
  createdAt: number
}

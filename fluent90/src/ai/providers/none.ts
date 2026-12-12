import type { ScoringProvider } from '../provider'
import { AiError } from './http'

const off = () => Promise.reject(new AiError('no AI provider is selected', 'config'))

/** The default: no AI. scoreAttempt never calls it; it exists so getProvider always returns something. */
export const noneProvider: ScoringProvider = {
  id: 'none',
  label: 'None',
  scoreText: off,
  test: off,
}

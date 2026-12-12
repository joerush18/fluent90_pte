import { loadSettings } from '../storage/settings'
import { isSpeechRecognitionSupported } from './speechRecognition'

export const NO_TRANSCRIPTION_NOTICE =
  "This browser can't transcribe speech, so only the length of your answer is scored. Use Chrome or Edge, or add a Gemini or Groq key in Settings."

/** True when speaking answers cannot be transcribed: no browser recognition and no AI provider that listens. */
export function speechWillNotBeTranscribed(): boolean {
  const { provider } = loadSettings()
  return !isSpeechRecognitionSupported() && (provider === 'none' || provider === 'ollama')
}

import { tokenize } from '../../scoring/normalize'

/**
 * Builds a Listening Fill in the Blanks item from one marked text, so the
 * audio and the transcript can never drift apart. `[word]` marks a blank.
 */
export function lfib(marked: string): { audio: { script: string }; transcript: string; answers: string[] } {
  const answers: string[] = []
  const transcript = marked.replace(/\[([^\]]+)\]/g, (_, word: string) => `{{${answers.push(word) - 1}}}`)
  return { audio: { script: marked.replace(/\[([^\]]+)\]/g, '$1') }, transcript, answers }
}

const SWAP = /^(.*?)\[([^|\]]+)\|([^\]]+)\](.*)$/

/**
 * Builds a Highlight Incorrect Words item from one marked text. `[spoken|shown]`
 * marks a word that is said one way in the audio and printed another way.
 */
export function hiw(marked: string): { audio: { script: string }; displayed: string; incorrectIndices: number[] } {
  const spoken: string[] = []
  const shown: string[] = []
  const incorrectIndices: number[] = []
  tokenize(marked).forEach((tok, i) => {
    const m = SWAP.exec(tok)
    if (!m) {
      spoken.push(tok)
      shown.push(tok)
      return
    }
    const [, pre, said, printed, post] = m
    spoken.push(pre + said + post)
    shown.push(pre + printed + post)
    incorrectIndices.push(i)
  })
  return { audio: { script: spoken.join(' ') }, displayed: shown.join(' '), incorrectIndices }
}

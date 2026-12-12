import 'fake-indexeddb/auto'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

vi.mock('../../audio/tts', () => ({
  speak: vi.fn(() => Promise.resolve()),
  speakDialogue: vi.fn(() => Promise.resolve()),
  cancelSpeech: vi.fn(),
}))

import { speak, speakDialogue } from '../../audio/tts'
import { answerShortQuestion } from '../../content/speaking/answerShortQuestion'
import { describeImage } from '../../content/speaking/describeImage'
import { readAloud } from '../../content/speaking/readAloud'
import { respondToSituation } from '../../content/speaking/respondToSituation'
import { summarizeGroupDiscussion } from '../../content/speaking/summarizeGroupDiscussion'
import PracticeRunner from '../../pages/PracticeRunner'
import { NO_TRANSCRIPTION_NOTICE } from '../../audio/speechSupport'
import { SPEECH_NOTICE } from '../../scoring/basicSpeaking'
import { getRecording, listAttempts } from '../../storage/attempts'
import { resetDbForTests } from '../../storage/db'
import { isTypeReady } from '../registry'

const SPEAKING = [
  'read-aloud',
  'repeat-sentence',
  'describe-image',
  'retell-lecture',
  'answer-short-question',
  'summarize-group-discussion',
  'respond-to-situation',
] as const

/* ---- Browser API fakes (jsdom has no microphone or speech recognition) ---- */

const tracks: { stopped: boolean }[] = []

class FakeMediaRecorder {
  static isTypeSupported() {
    return true
  }
  state: 'inactive' | 'recording' = 'inactive'
  mimeType = 'audio/webm'
  ondataavailable: ((e: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null
  start() {
    this.state = 'recording'
  }
  stop() {
    if (this.state === 'inactive') return
    this.state = 'inactive'
    this.ondataavailable?.({ data: new Blob(['voice'], { type: 'audio/webm' }) })
    this.onstop?.()
  }
}

class FakeRecognition {
  static instances: FakeRecognition[] = []
  continuous = false
  interimResults = false
  lang = ''
  onresult: ((e: unknown) => void) | null = null
  onerror: ((e: { error: string }) => void) | null = null
  onend: (() => void) | null = null
  aborted = false
  constructor() {
    FakeRecognition.instances.push(this)
  }
  start() {}
  stop() {
    setTimeout(() => this.onend?.(), 0)
  }
  abort() {
    this.aborted = true
  }
  say(text: string, confidence = 0.95) {
    this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, length: 1, 0: { transcript: text, confidence } }] })
  }
}

function micAllowed() {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: vi.fn(async () => {
        const t = { stopped: false, stop: () => (t.stopped = true) }
        tracks.push(t)
        return { getTracks: () => [t] }
      }),
    },
  })
}

beforeEach(async () => {
  await resetDbForTests()
  localStorage.clear()
  tracks.length = 0
  FakeRecognition.instances = []
  micAllowed()
  vi.stubGlobal('MediaRecorder', FakeMediaRecorder)
  vi.stubGlobal('SpeechRecognition', FakeRecognition)
  URL.createObjectURL = vi.fn(() => 'blob:recording')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true })
})

function runner(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice/:typeId" element={<PracticeRunner />} />
          <Route path="/practice/:typeId/:questionId" element={<PracticeRunner />} />
      </Routes>
    </MemoryRouter>,
  )
}

const lastRecognizer = () => FakeRecognition.instances[FakeRecognition.instances.length - 1]

describe('Speaking screens', () => {
  it('all seven speaking types are ready', () => {
    for (const t of SPEAKING) expect(isTypeReady(t), t).toBe(true)
  })

  it('RA: prep with the text, Start now, record, submit → scored, recording saved and playable', async () => {
    const user = userEvent.setup()
    const q = readAloud[0]
    const { unmount } = runner(`/practice/read-aloud?q=${q.id}`)
    expect(screen.getByText(q.text)).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('0:35')

    await user.click(screen.getByRole('button', { name: 'Start now' }))
    expect(await screen.findByText('Recording…')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('0:40')

    act(() => lastRecognizer().say(q.text))
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    const table = await screen.findByRole('table')
    const contentRow = within(table).getByText('Content').closest('tr')!
    expect(within(contentRow).getByText('5/5')).toBeInTheDocument()
    expect(within(table).getByText('Oral fluency')).toBeInTheDocument()
    expect(within(table).getByText('Pronunciation')).toBeInTheDocument()
    expect(screen.getByText('What we heard')).toBeInTheDocument()

    // The microphone is released once recording stops.
    expect(tracks.every((t) => t.stopped)).toBe(true)

    // The user can play back their own recording.
    const player = screen.getByLabelText('Your recording')
    expect(player.tagName).toBe('AUDIO')
    expect(player).toHaveAttribute('src', 'blob:recording')

    // The attempt is saved, and the recording is stored under the same attempt id.
    await waitFor(async () => expect(await listAttempts()).toHaveLength(1))
    const [attempt] = await listAttempts()
    expect(attempt.response).toMatchObject({ transcript: q.text, speechRecognitionAvailable: true })
    // (fake-indexeddb cannot clone a jsdom Blob faithfully, so only presence is checked.)
    await waitFor(async () => expect(await getRecording(attempt.id)).toBeDefined())

    unmount()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:recording')
  })

  it('auto-starts after prep and auto-submits when response time ends (ASQ)', async () => {
    // setImmediate stays real so fake-indexeddb keeps working.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] })
    const q = answerShortQuestion[0]
    runner(`/practice/answer-short-question?q=${q.id}`)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10)
    })
    expect(speak).toHaveBeenCalledWith((q.audio as { script: string }).script, expect.anything())
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000) // prep 3 s
    })
    expect(screen.getByText('Recording…')).toBeInTheDocument()
    act(() => lastRecognizer().say(q.acceptedAnswers[0]))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000) // response 10 s
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    vi.useRealTimers()
    expect(await screen.findByText('1 / 1')).toBeInTheDocument()
    expect(tracks.every((t) => t.stopped)).toBe(true)
  })

  it('without speech recognition the notice is shown', async () => {
    vi.stubGlobal('SpeechRecognition', undefined)
    const user = userEvent.setup()
    const q = readAloud[1]
    runner(`/practice/read-aloud?q=${q.id}`)
    await user.click(screen.getByRole('button', { name: 'Start now' }))
    await screen.findByText('Recording…')
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(await screen.findByText(SPEECH_NOTICE)).toBeInTheDocument()
  })

  it('warns before recording when speech cannot be transcribed and no AI provider listens', async () => {
    vi.stubGlobal('SpeechRecognition', undefined)
    runner(`/practice/read-aloud?q=${readAloud[0].id}`)
    expect(screen.getByText(NO_TRANSCRIPTION_NOTICE)).toBeInTheDocument()
  })

  it('does not warn when recognition is available, or when Gemini is the provider', () => {
    const { unmount } = runner(`/practice/read-aloud?q=${readAloud[0].id}`)
    expect(screen.queryByText(NO_TRANSCRIPTION_NOTICE)).not.toBeInTheDocument()
    unmount()
    vi.stubGlobal('SpeechRecognition', undefined)
    localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'gemini' }))
    runner(`/practice/read-aloud?q=${readAloud[0].id}`)
    expect(screen.queryByText(NO_TRANSCRIPTION_NOTICE)).not.toBeInTheDocument()
  })

  it('mic blocked: shows the notice and Skip question moves on', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: () => Promise.reject(new DOMException('no', 'NotAllowedError')) },
    })
    const user = userEvent.setup()
    runner(`/practice/read-aloud?q=${readAloud[0].id}`)
    await user.click(screen.getByRole('button', { name: 'Start now' }))
    expect(await screen.findByText('Microphone access is blocked')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Skip question' }))
    expect(await screen.findByText(readAloud[1].text)).toBeInTheDocument()
  })

  it('leaving mid-recording releases the mic and aborts recognition', async () => {
    const user = userEvent.setup()
    const { unmount } = runner(`/practice/read-aloud?q=${readAloud[0].id}`)
    await user.click(screen.getByRole('button', { name: 'Start now' }))
    await screen.findByText('Recording…')
    unmount()
    expect(tracks).toHaveLength(1)
    expect(tracks[0].stopped).toBe(true)
    expect(lastRecognizer().aborted).toBe(true)
  })

  it('DI shows the chart during a 25 s prep', () => {
    const q = describeImage[0]
    runner(`/practice/describe-image?q=${q.id}`)
    expect(screen.getByRole('img', { name: q.chart.title })).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('0:25')
  })

  it('RTS shows the situation and speaks it', async () => {
    const q = respondToSituation[0]
    runner(`/practice/respond-to-situation?q=${q.id}`)
    expect(screen.getByText(q.situation)).toBeInTheDocument()
    await waitFor(() => expect(speak).toHaveBeenCalledWith(q.situation, expect.anything()))
  })

  it('SGD plays a three-speaker dialogue', async () => {
    const q = summarizeGroupDiscussion[0]
    runner(`/practice/summarize-group-discussion?q=${q.id}`)
    await waitFor(() => expect(speakDialogue).toHaveBeenCalledWith(q.audio.dialogue, expect.anything()))
  })
})

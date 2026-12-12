import { useId, useRef, useState, type ReactNode } from 'react'
import { AiError, DEFAULT_MODELS, PROVIDER_LABELS, getProvider } from '../ai/provider'
import Button from '../components/ui/Button'
import type { ProviderId } from '../domain/types'
import { exportBackup, importBackup } from '../storage/backup'
import { voiceClips, VOICES, type VoiceId } from '../audio/cloudVoice'
import { VOICE_CHOICES, DEFAULT_OLLAMA_URL, PROVIDER_IDS, loadSettings, saveSettings, type Settings as SettingsT } from '../storage/settings'

const inputCls =
  'block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ' +
  'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ' +
  'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'

const DESCRIPTIONS: Record<ProviderId, string> = {
  none: 'Scores with simple built-in rules. Writing, reading and listening answers stay in your browser; speaking is transcribed by the browser\'s speech service (in Chrome, Google\'s servers).',
  gemini: 'Free key from Google AI Studio. Listens to your recordings, so it can judge pronunciation.',
  groq: 'Free key from console.groq.com. Transcribes recordings with Whisper, then scores the text.',
  openai: 'Paid key from platform.openai.com. Transcribes recordings with gpt-transcribe, then scores the text.',
  anthropic: 'Paid key from console.anthropic.com. Scores the text; speaking uses the browser\'s transcript.',
  ollama: 'Runs a model on your own computer. No key needed. Answers stay local only while the URL is localhost; speaking is still transcribed by the browser\'s speech service.',
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="clay space-y-5 p-6"
    >
      <h2 id={id} className="text-lg font-semibold text-slate-900 dark:text-white">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  )
}

function KeyInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="flex gap-2">
      <input
        id={id}
        type={shown ? 'text' : 'password'}
        autoComplete="off"
        spellCheck={false}
        className={inputCls}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <Button size="sm" className="h-auto shrink-0" onClick={() => setShown((v) => !v)} aria-pressed={shown}>
        {shown ? 'Hide' : 'Show'}
      </Button>
    </div>
  )
}

type Status = { kind: 'ok' | 'error' | 'busy'; text: string } | null

function StatusLine({ status }: { status: Status }) {
  if (!status) return null
  const tone =
    status.kind === 'ok'
      ? 'text-emerald-700 dark:text-emerald-400'
      : status.kind === 'error'
        ? 'text-rose-700 dark:text-rose-400'
        : 'text-slate-500 dark:text-slate-400'
  return (
    <p role={status.kind === 'error' ? 'alert' : 'status'} className={`text-sm ${tone}`}>
      {status.text}
    </p>
  )
}

const VOICE_LABELS: Record<(typeof VOICE_CHOICES)[number], { name: string; hint: string }> = {
  browser: { name: 'Browser voice', hint: 'Free and offline, but can be silent or robotic in some browsers.' },
  gemini: { name: 'Gemini voice', hint: 'Free key from Google AI Studio. Natural voice; free daily limit.' },
  openai: {
    name: 'OpenAI voice',
    hint: 'Paid key. Under about $1 to read every recording once. OpenAI says this voice model shuts down on 6 January 2027.',
  },
  groq: { name: 'Groq voice', hint: 'Key from console.groq.com. About $1 to read every recording once; reads in short pieces.' },
}

const VOICE_KEYS = {
  gemini: { field: 'geminiKey', label: 'Gemini API key', hint: 'Create a free key at aistudio.google.com → Get API key.' },
  openai: { field: 'openaiKey', label: 'OpenAI API key', hint: 'Create a key at platform.openai.com → API keys.' },
  groq: { field: 'groqKey', label: 'Groq API key', hint: 'Create a key at console.groq.com → API Keys.' },
} as const

const today = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function Code({ children }: { children: string }) {
  return (
    <code className="block overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 dark:bg-black/40">
      {children}
    </code>
  )
}

export default function Settings() {
  const [s, setS] = useState<SettingsT>(loadSettings)
  const [testStatus, setTestStatus] = useState<Status>(null)
  const [backupStatus, setBackupStatus] = useState<Status>(null)
  const [voiceStatus, setVoiceStatus] = useState<Status>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  /** Every change is saved straight away (to this browser's localStorage only). */
  function update(patch: Partial<SettingsT>) {
    // Saved outside the state updater, which React may call twice (StrictMode) or defer.
    const next = { ...s, ...patch }
    setS(next)
    saveSettings(next)
    setTestStatus(null)
  }

  function removeKeys() {
    update({ geminiKey: undefined, groqKey: undefined, openaiKey: undefined, anthropicKey: undefined })
    setTestStatus({ kind: 'ok', text: 'API keys removed from this browser.' })
  }

  async function testConnection() {
    setTestStatus({ kind: 'busy', text: 'Testing…' })
    try {
      await getProvider(s).test()
      setTestStatus({ kind: 'ok', text: `Connected to ${PROVIDER_LABELS[s.provider]}.` })
    } catch (e) {
      // AiError messages never contain the key; other errors get a generic text.
      setTestStatus({ kind: 'error', text: `Connection failed: ${e instanceof AiError ? e.message : 'unexpected error'}.` })
    }
  }

  const voiceKeyField = s.voice && s.voice !== 'browser' ? VOICE_KEYS[s.voice] : undefined
  const voiceKey = voiceKeyField ? s[voiceKeyField.field] : undefined

  async function testVoice() {
    setVoiceStatus({ kind: 'busy', text: 'Making a sample…' })
    try {
      const id = s.voice as VoiceId
      const [blob] = await voiceClips(id, { text: 'This is the voice for your listening practice.' }, voiceKey ?? '')
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audio.onended = () => URL.revokeObjectURL(url)
      await audio.play()
      setVoiceStatus({ kind: 'ok', text: `${VOICES[id].label} voice works. Listening questions will use it.` })
    } catch (e) {
      // AiError messages never contain the key; other errors get a generic text.
      setVoiceStatus({ kind: 'error', text: `Voice test failed: ${e instanceof AiError ? e.message : 'the sample could not be played'}.` })
    }
  }

  async function download() {
    setBackupStatus(null)
    try {
      const blob = await exportBackup()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fluent90-backup-${today()}.json`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setBackupStatus({ kind: 'ok', text: 'Backup downloaded.' })
    } catch {
      setBackupStatus({ kind: 'error', text: 'Could not create the backup.' })
    }
  }

  async function restore(file: File | undefined) {
    if (!file) return
    setBackupStatus({ kind: 'busy', text: 'Importing…' })
    try {
      const { attempts } = await importBackup(file)
      setBackupStatus({ kind: 'ok', text: `Imported ${attempts} attempt${attempts === 1 ? '' : 's'}.` })
    } catch (e) {
      setBackupStatus({ kind: 'error', text: e instanceof Error ? e.message : 'Import failed.' })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const hasKeys = !!(s.geminiKey || s.groqKey || s.openaiKey || s.anthropicKey)
  const ollamaModel = s.ollamaModel?.trim() || DEFAULT_MODELS.ollama
  const origin = window.location.origin

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Fluent90 works fully without AI. Add a free AI provider for detailed speaking and writing feedback.
        </p>
      </header>

      <Card title="AI scoring">
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          Keys stay in this browser only. They are stored on this device and sent only to the provider you choose, never
          to us.
        </p>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Provider</legend>
          {PROVIDER_IDS.map((id) => (
            <label
              key={id}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50/60 dark:border-slate-700 dark:has-[:checked]:bg-indigo-500/10"
            >
              <input
                type="radio"
                name="provider"
                value={id}
                checked={s.provider === id}
                onChange={() => update({ provider: id })}
                className="mt-1"
              />
              <span>
                <span className="block text-sm font-medium text-slate-900 dark:text-white">{PROVIDER_LABELS[id]}</span>
                <span className="block text-sm text-slate-500 dark:text-slate-400">{DESCRIPTIONS[id]}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {s.provider === 'gemini' && (
          <div className="space-y-4">
            <Field label="Gemini API key" hint="Create a free key at aistudio.google.com → Get API key.">
              {(id) => <KeyInput id={id} value={s.geminiKey ?? ''} onChange={(v) => update({ geminiKey: v })} />}
            </Field>
            <Field label="Gemini model" hint={`Leave empty for ${DEFAULT_MODELS.gemini}.`}>
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={DEFAULT_MODELS.gemini}
                  value={s.geminiModel ?? ''}
                  onChange={(e) => update({ geminiModel: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}

        {s.provider === 'groq' && (
          <div className="space-y-4">
            <Field label="Groq API key" hint="Create a free key at console.groq.com → API Keys.">
              {(id) => <KeyInput id={id} value={s.groqKey ?? ''} onChange={(v) => update({ groqKey: v })} />}
            </Field>
            <Field label="Groq model" hint={`Leave empty for ${DEFAULT_MODELS.groq}. Speech is transcribed with ${DEFAULT_MODELS.groqWhisper}.`}>
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={DEFAULT_MODELS.groq}
                  value={s.groqModel ?? ''}
                  onChange={(e) => update({ groqModel: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}

        {s.provider === 'openai' && (
          <div className="space-y-4">
            <Field label="OpenAI API key" hint="Create a key at platform.openai.com → API keys. Usage is billed to your OpenAI account.">
              {(id) => <KeyInput id={id} value={s.openaiKey ?? ''} onChange={(v) => update({ openaiKey: v })} />}
            </Field>
            <Field label="OpenAI model" hint={`Leave empty for ${DEFAULT_MODELS.openai}. Speech is transcribed with ${DEFAULT_MODELS.openaiTranscribe}.`}>
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={DEFAULT_MODELS.openai}
                  value={s.openaiModel ?? ''}
                  onChange={(e) => update({ openaiModel: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}

        {s.provider === 'anthropic' && (
          <div className="space-y-4">
            <Field label="Anthropic API key" hint="Create a key at console.anthropic.com → API keys. Usage is billed to your Anthropic account.">
              {(id) => <KeyInput id={id} value={s.anthropicKey ?? ''} onChange={(v) => update({ anthropicKey: v })} />}
            </Field>
            <Field label="Claude model" hint={`Leave empty for ${DEFAULT_MODELS.anthropic}. For lower cost, enter claude-haiku-5-5.`}>
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={DEFAULT_MODELS.anthropic}
                  value={s.anthropicModel ?? ''}
                  onChange={(e) => update({ anthropicModel: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}

        {s.provider === 'ollama' && (
          <div className="space-y-4">
            <Field label="Ollama URL">
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={DEFAULT_OLLAMA_URL}
                  value={s.ollamaUrl}
                  onChange={(e) => update({ ollamaUrl: e.target.value })}
                />
              )}
            </Field>
            <Field label="Ollama model" hint={`Leave empty for ${DEFAULT_MODELS.ollama}.`}>
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={DEFAULT_MODELS.ollama}
                  value={s.ollamaModel ?? ''}
                  onChange={(e) => update({ ollamaModel: e.target.value })}
                />
              )}
            </Field>
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
              <h3 className="font-medium text-slate-900 dark:text-white">Run locally with Ollama</h3>
              <ol className="list-decimal space-y-2 pl-5">
                <li>Install Ollama from ollama.com.</li>
                <li>
                  Download the model:
                  <Code>{`ollama pull ${ollamaModel}`}</Code>
                </li>
                <li>
                  Quit the Ollama desktop app if it is running (it already holds the port and ignores this setting), then
                  start Ollama so this page is allowed to talk to it. Allowing only this site is the narrower option:
                  <Code>{`OLLAMA_ORIGINS=${origin} ollama serve`}</Code>
                  or allow any site:
                  <Code>OLLAMA_ORIGINS=* ollama serve</Code>
                  To keep using the desktop app instead, set <code className="font-mono">OLLAMA_ORIGINS</code> in its
                  environment (macOS: <code className="font-mono">{`launchctl setenv OLLAMA_ORIGINS "${origin}"`}</code>, then
                  restart the app).
                </li>
                <li>
                  Press “Test connection”. If the browser asks to allow this site to access devices on your local
                  network, allow it. Speaking is scored from the browser’s transcript.
                </li>
              </ol>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={testConnection} disabled={s.provider === 'none' || testStatus?.kind === 'busy'}>
            Test connection
          </Button>
          <Button onClick={removeKeys} disabled={!hasKeys}>
            Remove keys
          </Button>
        </div>
        <StatusLine status={testStatus} />
      </Card>

      <Card title="Listening voice">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Listening recordings use your browser's voice. If you cannot hear it, choose an AI voice: it reads each
          recording once with your key, and the clip is kept in this browser for next time. Only the recording's script
          is sent to that provider.
        </p>
        <fieldset className="space-y-2">
          <legend className="sr-only">Who reads the recordings</legend>
          {VOICE_CHOICES.map((v) => (
            <label key={v} className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm">
              <input
                type="radio"
                name="voice"
                className="mt-1 h-4 w-4 accent-indigo-600"
                checked={(s.voice ?? 'browser') === v}
                onChange={() => {
                  update({ voice: v })
                  setVoiceStatus(null)
                }}
              />
              <span>
                <span className="block font-medium text-slate-800 dark:text-slate-100">{VOICE_LABELS[v].name}</span>
                <span className="block text-slate-500 dark:text-slate-400">{VOICE_LABELS[v].hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {voiceKeyField && s.provider !== s.voice && (
          <Field label={voiceKeyField.label} hint={voiceKeyField.hint}>
            {(id) => <KeyInput id={id} value={voiceKey ?? ''} onChange={(v) => update({ [voiceKeyField.field]: v })} />}
          </Field>
        )}
        {voiceKeyField && (
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void testVoice()} disabled={!voiceKey?.trim() || voiceStatus?.kind === 'busy'}>
              Test voice
            </Button>
          </div>
        )}
        <StatusLine status={voiceStatus} />
      </Card>

      <Card title="Backup">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your attempts and mock exams live in this browser. Download a backup to keep them or move them to another
          device. Recordings are not included.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={download}>Export backup</Button>
          <Button onClick={() => fileRef.current?.click()}>Import backup</Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Backup file to import"
            tabIndex={-1}
            onChange={(e) => void restore(e.target.files?.[0])}
          />
        </div>
        <StatusLine status={backupStatus} />
      </Card>
    </div>
  )
}

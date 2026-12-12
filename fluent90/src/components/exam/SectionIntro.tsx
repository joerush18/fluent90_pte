import type { Section } from '../../domain/types'
import { SECTION_TITLES } from '../../domain/sections'

const TIMING: Record<Section, string> = {
  'speaking-writing':
    'You have 35 minutes for the speaking questions. Summarize Written Text (10 minutes each) and Write Essay (20 minutes) are timed separately.',
  reading: 'You have 30 minutes for this part.',
  listening:
    'Summarize Spoken Text is timed separately (10 minutes). You then have 43 minutes for the rest of this part.',
}

/** The screen before a section: what is in it and how it is timed. The exam's Next starts it. */
export default function SectionIntro({ section, count }: { section: Section; count: number }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-xl font-semibold">{SECTION_TITLES[section]}</h1>
      <p className="text-slate-700">{`This part has ${count} question${count === 1 ? '' : 's'}.`}</p>
      <p className="text-slate-700">{TIMING[section]}</p>
      <ul className="list-disc space-y-1 pl-6 text-slate-700">
        <li>The timer starts when the first question appears.</li>
        <li>Recordings play once. Speaking questions record automatically after a short tone.</li>
        <li>Once you click Next you cannot return to a question.</li>
        <li>If time runs out, your answers so far are submitted and the rest of the part counts as unanswered.</li>
      </ul>
      <p className="text-slate-700">Click Next when you are ready.</p>
    </div>
  )
}

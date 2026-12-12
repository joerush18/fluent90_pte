import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { STUDY_NOTES } from '../content/studyNotes'
import { QUESTION_TYPES } from '../domain/questionTypes'
import { SECTIONS } from '../domain/sections'
import type { QuestionTypeId } from '../domain/types'
import StudyNotes from './StudyNotes'
import StudyOverview from './StudyOverview'

const TYPES = Object.keys(QUESTION_TYPES) as QuestionTypeId[]

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/study" element={<StudyOverview />} />
        <Route path="/study/:typeId" element={<StudyNotes />} />
      </Routes>
    </MemoryRouter>,
  )

describe('Study overview', () => {
  it('groups every question type under its part', () => {
    at('/study')
    expect(screen.getByRole('heading', { level: 1, name: 'Study' })).toBeInTheDocument()
    for (const s of SECTIONS) expect(screen.getByRole('heading', { level: 2, name: s.title })).toBeInTheDocument()
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    for (const t of TYPES) expect(hrefs).toContain(`/study/${t}`)
  })

  it('lists official resources that open safely in a new tab', () => {
    at('/study')
    const box = screen.getByRole('region', { name: 'Official resources' })
    const links = within(box).getAllByRole('link')
    expect(links.length).toBeGreaterThanOrEqual(3)
    for (const a of links) {
      expect(a).toHaveAttribute('target', '_blank')
      expect(a.getAttribute('rel')).toContain('noopener')
      expect(a).toHaveAccessibleName(/opens in a new tab/)
    }
  })
})

describe('Study notes page', () => {
  it('shows every part of the note', () => {
    at('/study/write-essay')
    expect(screen.getByRole('heading', { level: 1, name: 'Write Essay' })).toBeInTheDocument()
    const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(h2).toEqual(['What it tests', 'Timing', 'How it is scored', 'Method', 'Common mistakes', 'Worked example', 'Official resources'])
    for (const m of STUDY_NOTES['write-essay'].method) expect(screen.getByText(m)).toBeInTheDocument()
    expect(screen.getByText(STUDY_NOTES['write-essay'].example.walkthrough)).toBeInTheDocument()
  })

  it('leaves out Timing when a note has none', () => {
    const type = TYPES.find((t) => !STUDY_NOTES[t].timing)
    if (!type) return // every note has a confirmed timing today
    at(`/study/${type}`)
    expect(screen.queryByRole('heading', { name: 'Timing' })).toBeNull()
  })

  it('links to practise this type and to the next type', () => {
    at('/study/write-essay')
    expect(screen.getByRole('link', { name: 'Practise this' })).toHaveAttribute('href', '/practice/write-essay')
    const next = TYPES[TYPES.indexOf('write-essay') + 1]
    expect(screen.getByRole('link', { name: `Next: ${QUESTION_TYPES[next].label}` })).toHaveAttribute('href', `/study/${next}`)
  })

  it('has no next link on the last type and no previous link on the first', () => {
    const { unmount } = at(`/study/${TYPES.at(-1)}`)
    expect(screen.queryByRole('link', { name: /^Next:/ })).toBeNull()
    unmount()
    at(`/study/${TYPES[0]}`)
    expect(screen.queryByRole('link', { name: /^Previous:/ })).toBeNull()
  })

  it('says so for an unknown type', () => {
    at('/study/nope')
    expect(screen.getByRole('heading', { name: 'Study notes not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All study notes' })).toHaveAttribute('href', '/study')
  })
})

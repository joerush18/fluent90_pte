import { getQuestion } from '.'
import { QUESTION_TYPES } from '../domain/questionTypes'
import type { QuestionTypeId } from '../domain/types'
import { OFFICIAL_RESOURCES, STUDY_NOTES } from './studyNotes'

const TYPES = Object.keys(QUESTION_TYPES) as QuestionTypeId[]
const PEARSON = /^https:\/\/(www\.)?(pearsonpte|pearson)\.com\//
const filled = (s: string) => s.trim() === s && s.length > 0

describe('study notes', () => {
  it('has a note for every question type and nothing else', () => {
    expect(Object.keys(STUDY_NOTES).sort()).toEqual([...TYPES].sort())
  })

  it.each(TYPES)('%s note is complete', (type) => {
    const n = STUDY_NOTES[type]
    expect(filled(n.tests)).toBe(true)
    if (n.timing !== undefined) expect(filled(n.timing)).toBe(true)
    expect(n.scoring.length).toBeGreaterThanOrEqual(1)
    expect(n.method.length).toBeGreaterThanOrEqual(3)
    expect(n.method.length).toBeLessThanOrEqual(6)
    expect(n.mistakes.length).toBeGreaterThanOrEqual(2)
    expect(n.mistakes.length).toBeLessThanOrEqual(4)
    for (const s of [...n.scoring, ...n.method, ...n.mistakes]) expect(filled(s)).toBe(true)
    expect(getQuestion(n.example.questionId)?.type).toBe(type)
    expect(n.example.walkthrough.length).toBeGreaterThanOrEqual(60)
    expect(n.links.length).toBeGreaterThanOrEqual(1)
    for (const l of n.links) {
      expect(l.url).toMatch(PEARSON)
      expect(filled(l.label)).toBe(true)
    }
  })

  it('uses no emoji', () => {
    expect(JSON.stringify({ STUDY_NOTES, OFFICIAL_RESOURCES })).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  it('lists the official resources', () => {
    expect(OFFICIAL_RESOURCES.length).toBeGreaterThanOrEqual(3)
    for (const r of OFFICIAL_RESOURCES) {
      expect(r.url).toMatch(PEARSON)
      expect(filled(r.label) && filled(r.blurb)).toBe(true)
    }
  })
})

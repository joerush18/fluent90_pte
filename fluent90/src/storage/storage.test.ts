import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Attempt } from '../domain/types'
import { resetDbForTests } from './db'
import { listAttempts, saveAttempt } from './attempts'
import { getUnfinishedMockSession, saveMockSession, type MockSession } from './mockSessions'
import { exportBackup, importBackup } from './backup'
import { loadSettings } from './settings'

const mk = (id: string, type: string, createdAt: number, mode: 'practice' | 'mock' = 'practice') =>
  ({
    id,
    questionId: 'q-' + id,
    type,
    mode,
    response: 'r',
    result: { overall: 50 },
    provider: 'none',
    createdAt,
  }) as unknown as Attempt

beforeEach(async () => {
  await resetDbForTests()
  localStorage.clear()
})

describe('storage', () => {
  it('saves and lists attempts newest first', async () => {
    await saveAttempt(mk('a', 'x', 1))
    await saveAttempt(mk('b', 'x', 3))
    await saveAttempt(mk('c', 'x', 2))
    expect((await listAttempts()).map((a) => a.id)).toEqual(['b', 'c', 'a'])
  })

  it('filters by type', async () => {
    await saveAttempt(mk('a', 'x', 1))
    await saveAttempt(mk('b', 'y', 2, 'mock'))
    expect((await listAttempts({ type: 'y' as never })).map((a) => a.id)).toEqual(['b'])
    expect((await listAttempts({ mode: 'practice' })).map((a) => a.id)).toEqual(['a'])
  })

  it('export then import into empty db restores attempts', async () => {
    await saveAttempt(mk('a', 'x', 1))
    await saveAttempt(mk('b', 'x', 2))
    const blob = await exportBackup()
    await resetDbForTests()
    expect(await listAttempts()).toHaveLength(0)
    const res = await importBackup(new File([blob], 'b.json'))
    expect(res.attempts).toBe(2)
    expect(await listAttempts()).toHaveLength(2)
  })

  it('import rejects version 2', async () => {
    const f = new File([JSON.stringify({ version: 2, attempts: [], mockSessions: [] })], 'b.json')
    await expect(importBackup(f)).rejects.toThrow(/version/i)
    await expect(importBackup(new File(['not json'], 'b.json'))).rejects.toThrow(/JSON/i)
  })

  it('getUnfinishedMockSession returns the session without finishedAt', async () => {
    const base: MockSession = {
      id: 'm1', kind: 'full', itemIds: [], currentIndex: 0, startedAt: 1, sectionDeadlines: {},
    }
    await saveMockSession({ ...base, finishedAt: 5 })
    await saveMockSession({ ...base, id: 'm2' })
    expect((await getUnfinishedMockSession())?.id).toBe('m2')
  })

  it('loadSettings defaults provider to none', () => {
    const s = loadSettings()
    expect(s.provider).toBe('none')
    expect(s.ollamaUrl).toBe('http://localhost:11434')
    localStorage.setItem('fluent90.settings', '{bad')
    expect(loadSettings().provider).toBe('none')
  })

  it('loadSettings drops fields of the wrong type back to defaults', () => {
    localStorage.setItem(
      'fluent90.settings',
      JSON.stringify({ provider: 'mistral', geminiKey: 42, groqKey: 'gk', ollamaUrl: null, geminiModel: ['x'], ollamaModel: 'm' }),
    )
    expect(loadSettings()).toEqual({ provider: 'none', groqKey: 'gk', ollamaUrl: 'http://localhost:11434', ollamaModel: 'm' })
    localStorage.setItem('fluent90.settings', JSON.stringify({ provider: 'groq' }))
    expect(loadSettings().provider).toBe('groq')
    localStorage.removeItem('fluent90.settings')
  })

  it('loadSettings keeps a known voice choice and upgrades the old Gemini switch', () => {
    localStorage.setItem('fluent90.settings', JSON.stringify({ voice: 'groq' }))
    expect(loadSettings().voice).toBe('groq')
    localStorage.setItem('fluent90.settings', JSON.stringify({ voice: 'siri' }))
    expect(loadSettings().voice).toBeUndefined()
    localStorage.setItem('fluent90.settings', JSON.stringify({ geminiVoice: true }))
    expect(loadSettings().voice).toBe('gemini')
    localStorage.removeItem('fluent90.settings')
  })

  it('import rejects malformed records without writing anything', async () => {
    await saveAttempt(mk('a', 'x', 1))
    const bad = { version: 1, attempts: [mk('b', 'x', 2), null], mockSessions: [] }
    await expect(importBackup(new File([JSON.stringify(bad)], 'b.json'))).rejects.toThrow(/attempts\[1\]/)
    const noId = { version: 1, attempts: [mk('c', 'x', 2), { createdAt: 1 }], mockSessions: [] }
    await expect(importBackup(new File([JSON.stringify(noId)], 'b.json'))).rejects.toThrow(/malformed/)
    expect(await listAttempts()).toHaveLength(1)
  })

  it('import keeps the optional auto flag and rejects a malformed one', async () => {
    const auto = { ...mk('z', 'x', 3), auto: true }
    await importBackup(new File([JSON.stringify({ version: 1, attempts: [auto], mockSessions: [] })], 'b.json'))
    expect((await listAttempts())[0].auto).toBe(true)
    const bad = { version: 1, attempts: [{ ...mk('y', 'x', 4), auto: 'yes' }], mockSessions: [] }
    await expect(importBackup(new File([JSON.stringify(bad)], 'b.json'))).rejects.toThrow(/malformed/)
  })

  it('import rejects non-array attempts', async () => {
    const f = new File([JSON.stringify({ version: 1, attempts: {}, mockSessions: [] })], 'b.json')
    await expect(importBackup(f)).rejects.toThrow(/attempts/)
  })

  it('import merges by id over existing rows', async () => {
    await saveAttempt(mk('a', 'x', 1))
    await saveAttempt(mk('z', 'x', 9))
    const data = { version: 1, attempts: [mk('a', 'y', 5), mk('b', 'x', 2)], mockSessions: [] }
    await importBackup(new File([JSON.stringify(data)], 'b.json'))
    const all = await listAttempts()
    expect(all.map((a) => a.id).sort()).toEqual(['a', 'b', 'z'])
    expect(all.find((a) => a.id === 'a')?.type).toBe('y')
  })

  it('getUnfinishedMockSession returns the most recently started unfinished session', async () => {
    const base: MockSession = {
      id: 'm1', kind: 'full', itemIds: [], currentIndex: 0, startedAt: 1, sectionDeadlines: {},
    }
    await saveMockSession(base)
    await saveMockSession({ ...base, id: 'm2', startedAt: 7 })
    await saveMockSession({ ...base, id: 'm3', startedAt: 9, finishedAt: 10 })
    await saveMockSession({ ...base, id: 'm4', startedAt: 3, finishedAt: null as unknown as undefined })
    expect((await getUnfinishedMockSession())?.id).toBe('m2')
  })
})

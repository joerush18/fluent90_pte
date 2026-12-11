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
})

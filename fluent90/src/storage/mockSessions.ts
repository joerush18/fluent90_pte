import { getDb } from './db'

export type MockSession = {
  id: string
  kind: 'full' | 'reading' | 'listening' | 'speaking-writing'
  itemIds: string[]
  currentIndex: number
  startedAt: number
  finishedAt?: number
  /** Date.now() deadline of each timed section, set when the section starts (keyed by section id). */
  sectionDeadlines: Record<string, number>
  /** Set once the mic check and introduction are done; a refresh after this offers "Resume test". */
  begun?: boolean
  /** Full test: the optional break after Reading is still to be offered (survives a refresh). */
  breakPending?: boolean
}

export async function saveMockSession(s: MockSession): Promise<void> {
  await (await getDb()).put('mockSessions', s)
}

export async function getMockSession(id: string): Promise<MockSession | undefined> {
  return (await getDb()).get('mockSessions', id)
}

export async function getUnfinishedMockSession(): Promise<MockSession | undefined> {
  const all: MockSession[] = await (await getDb()).getAll('mockSessions')
  return all
    .filter((s) => s.finishedAt == null)
    .sort((a, b) => b.startedAt - a.startedAt)[0]
}

/** All sessions, newest first. */
export async function listMockSessions(): Promise<MockSession[]> {
  const all: MockSession[] = await (await getDb()).getAll('mockSessions')
  return all.sort((a, b) => b.startedAt - a.startedAt)
}

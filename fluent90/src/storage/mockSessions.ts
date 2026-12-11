import { getDb } from './db'

export type MockSession = {
  id: string
  kind: 'full' | 'reading' | 'listening' | 'speaking-writing'
  itemIds: string[]
  currentIndex: number
  startedAt: number
  finishedAt?: number
  sectionDeadlines: Record<string, number>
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
    .filter((s) => s.finishedAt === undefined)
    .sort((a, b) => b.startedAt - a.startedAt)[0]
}

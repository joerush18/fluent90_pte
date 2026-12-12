import type { Attempt, QuestionTypeId } from '../domain/types'
import { getDb } from './db'

export async function saveAttempt(a: Attempt): Promise<void> {
  await (await getDb()).put('attempts', a)
}

export async function listAttempts(
  filter?: { type?: QuestionTypeId; mode?: 'practice' | 'mock'; includePending?: boolean },
): Promise<Attempt[]> {
  const db = await getDb()
  let all: Attempt[] = filter?.type
    ? await db.getAllFromIndex('attempts', 'byType', filter.type)
    : await db.getAll('attempts')
  if (filter?.mode) all = all.filter((a) => a.mode === filter.mode)
  // Answers still waiting for their score are not results yet.
  if (!filter?.includePending) all = all.filter((a) => !a.pending)
  return all.sort((x, y) => y.createdAt - x.createdAt)
}

export async function saveRecording(attemptId: string, blob: Blob): Promise<void> {
  await (await getDb()).put('recordings', blob, attemptId)
}

export async function getRecording(attemptId: string): Promise<Blob | undefined> {
  return (await getDb()).get('recordings', attemptId)
}

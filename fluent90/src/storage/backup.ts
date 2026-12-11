import type { Attempt } from '../domain/types'
import { getDb } from './db'
import type { MockSession } from './mockSessions'

/** Recordings are intentionally excluded from backups. */
export async function exportBackup(): Promise<Blob> {
  const db = await getDb()
  const attempts: Attempt[] = await db.getAll('attempts')
  const mockSessions: MockSession[] = await db.getAll('mockSessions')
  return new Blob([JSON.stringify({ version: 1, attempts, mockSessions })], {
    type: 'application/json',
  })
}

export async function importBackup(file: File): Promise<{ attempts: number }> {
  let data: { version?: unknown; attempts?: unknown; mockSessions?: unknown }
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('Invalid backup file: not valid JSON.')
  }
  if (!data || typeof data !== 'object' || data.version !== 1) {
    throw new Error(`Unsupported backup version: ${String(data?.version)}. Expected version 1.`)
  }
  const attempts = Array.isArray(data.attempts) ? (data.attempts as Attempt[]) : []
  const sessions = Array.isArray(data.mockSessions) ? (data.mockSessions as MockSession[]) : []
  const db = await getDb()
  const tx = db.transaction(['attempts', 'mockSessions'], 'readwrite')
  for (const a of attempts) tx.objectStore('attempts').put(a)
  for (const s of sessions) tx.objectStore('mockSessions').put(s)
  await tx.done
  return { attempts: attempts.length }
}

import { openDB, deleteDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'fluent90'
let dbPromise: Promise<IDBPDatabase> | undefined

export function getDb(): Promise<IDBPDatabase> {
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(db) {
      const attempts = db.createObjectStore('attempts', { keyPath: 'id' })
      attempts.createIndex('byType', 'type')
      attempts.createIndex('byCreatedAt', 'createdAt')
      db.createObjectStore('mockSessions', { keyPath: 'id' })
      db.createObjectStore('recordings')
    },
  })
  return dbPromise
}

/** Closes the cached connection and deletes the database. For tests. */
export async function resetDbForTests(): Promise<void> {
  if (dbPromise) {
    const db = await dbPromise
    db.close()
    dbPromise = undefined
  }
  await deleteDB(DB_NAME)
}

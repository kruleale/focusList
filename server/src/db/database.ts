import { DatabaseSync } from 'node:sqlite'

export function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path)
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          TEXT    PRIMARY KEY,
      title       TEXT    NOT NULL,
      description TEXT    NOT NULL DEFAULT '',
      subject     TEXT    NOT NULL,
      due_date    TEXT    NOT NULL,
      priority    TEXT    NOT NULL CHECK (priority IN ('alta', 'media', 'baja')),
      status      TEXT    NOT NULL CHECK (status IN ('pendiente', 'en-progreso', 'completada')),
      favorite    INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    NOT NULL
    )
  `)
  return db
}

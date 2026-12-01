import type { DatabaseSync } from 'node:sqlite'
import type { Priority, Status, Task } from '../types.ts'

interface TaskRow {
  id: string
  title: string
  description: string
  subject: string
  due_date: string
  priority: string
  status: string
  favorite: number
  created_at: string
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    subject: row.subject,
    dueDate: row.due_date,
    priority: row.priority as Priority,
    status: row.status as Status,
    favorite: row.favorite === 1,
    createdAt: row.created_at,
  }
}

/** Único lugar que sabe que los datos viven en SQLite. */
export function createTaskRepository(db: DatabaseSync) {
  const insertStmt = db.prepare(`
    INSERT INTO tasks (id, title, description, subject, due_date, priority, status, favorite, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const findAllStmt = db.prepare('SELECT * FROM tasks ORDER BY created_at')
  const findByIdStmt = db.prepare('SELECT * FROM tasks WHERE id = ?')
  const updateStmt = db.prepare(`
    UPDATE tasks
    SET title = ?, description = ?, subject = ?, due_date = ?, priority = ?, status = ?, favorite = ?
    WHERE id = ?
  `)
  const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?')

  return {
    insert(task: Task): void {
      insertStmt.run(
        task.id, task.title, task.description, task.subject, task.dueDate,
        task.priority, task.status, task.favorite ? 1 : 0, task.createdAt,
      )
    },
    findAll(): Task[] {
      return (findAllStmt.all() as unknown as TaskRow[]).map(toTask)
    },
    findById(id: string): Task | undefined {
      const row = findByIdStmt.get(id) as unknown as TaskRow | undefined
      return row ? toTask(row) : undefined
    },
    update(task: Task): void {
      updateStmt.run(
        task.title, task.description, task.subject, task.dueDate,
        task.priority, task.status, task.favorite ? 1 : 0, task.id,
      )
    },
    /** Devuelve true si borró algo. */
    delete(id: string): boolean {
      return Number(deleteStmt.run(id).changes) > 0
    },
  }
}

export type TaskRepository = ReturnType<typeof createTaskRepository>

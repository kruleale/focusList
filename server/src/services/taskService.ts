import { randomUUID } from 'node:crypto'
import { NotFoundError, ValidationError } from '../errors.ts'
import type { TaskRepository } from '../repositories/taskRepository.ts'
import { PRIORITIES, STATUSES, type CreateTaskInput, type Priority, type Status, type Task } from '../types.ts'

const MAX_TITLE_LENGTH = 120

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  // Descarta fechas que no existen, como 2026-02-30
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Valida el body que llega del cliente y lo convierte en un CreateTaskInput limpio. */
export function validateCreateTask(body: unknown): CreateTaskInput {
  const data = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>
  const errors: Record<string, string> = {}

  const title = typeof data.title === 'string' ? data.title.trim() : ''
  if (title === '') errors.title = 'El título es obligatorio.'
  else if (title.length > MAX_TITLE_LENGTH) errors.title = `El título no puede superar ${MAX_TITLE_LENGTH} caracteres.`

  const dueDate = typeof data.dueDate === 'string' ? data.dueDate : ''
  if (!isRealDate(dueDate)) errors.dueDate = 'La fecha de entrega es obligatoria y debe tener formato YYYY-MM-DD.'

  const priority = data.priority ?? 'media'
  if (!PRIORITIES.includes(priority as Priority)) errors.priority = 'La prioridad debe ser alta, media o baja.'

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  const subject = typeof data.subject === 'string' ? data.subject.trim() : ''
  const description = typeof data.description === 'string' ? data.description.trim() : ''

  return { title, description, subject: subject || 'General', dueDate, priority: priority as Priority }
}

/** Reglas de negocio de las tareas. No sabe nada de HTTP ni de SQL. */
export function createTaskService(repository: TaskRepository) {
  return {
    createTask(body: unknown): Task {
      const input = validateCreateTask(body)
      const task: Task = {
        ...input,
        id: randomUUID(),
        status: 'pendiente',
        favorite: false,
        createdAt: new Date().toISOString(),
      }
      repository.insert(task)
      return task
    },
    listTasks(): Task[] {
      return repository.findAll()
    },
    getTask(id: string): Task {
      const task = repository.findById(id)
      if (!task) throw new NotFoundError()
      return task
    },
    /** Edita los campos que carga el usuario. Estado, favorito y fecha de creación no cambian. */
    updateTask(id: string, body: unknown): Task {
      const current = this.getTask(id)
      const updated: Task = { ...current, ...validateCreateTask(body) }
      repository.update(updated)
      return updated
    },
    setStatus(id: string, body: unknown): Task {
      const status = (body as { status?: unknown } | null)?.status
      if (!STATUSES.includes(status as Status)) {
        throw new ValidationError({ status: 'El estado debe ser pendiente, en-progreso o completada.' })
      }
      const updated: Task = { ...this.getTask(id), status: status as Status }
      repository.update(updated)
      return updated
    },
    setFavorite(id: string, body: unknown): Task {
      const favorite = (body as { favorite?: unknown } | null)?.favorite
      if (typeof favorite !== 'boolean') {
        throw new ValidationError({ favorite: 'favorite debe ser true o false.' })
      }
      const updated: Task = { ...this.getTask(id), favorite }
      repository.update(updated)
      return updated
    },
    deleteTask(id: string): void {
      if (!repository.delete(id)) throw new NotFoundError()
    },
  }
}

export type TaskService = ReturnType<typeof createTaskService>

export const PRIORITIES = ['alta', 'media', 'baja'] as const
export const STATUSES = ['pendiente', 'en-progreso', 'completada'] as const

export type Priority = (typeof PRIORITIES)[number]
export type Status = (typeof STATUSES)[number]

export interface Task {
  id: string
  title: string
  description: string
  subject: string
  dueDate: string // YYYY-MM-DD
  priority: Priority
  status: Status
  favorite: boolean
  createdAt: string // ISO 8601
}

/** Lo que el cliente puede mandar al crear una tarea. El resto lo decide el backend. */
export interface CreateTaskInput {
  title: string
  description: string
  subject: string
  dueDate: string
  priority: Priority
}

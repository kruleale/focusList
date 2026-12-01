export type Priority = 'alta' | 'media' | 'baja'
export type Status = 'pendiente' | 'en-progreso' | 'completada'

export interface Task {
  id: string
  title: string
  description: string
  subject: string
  dueDate: string // formato YYYY-MM-DD
  priority: Priority
  status: Status
  favorite: boolean
  createdAt: string
}

export type NewTask = Omit<Task, 'id' | 'status' | 'favorite' | 'createdAt'>

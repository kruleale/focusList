import type { Priority, Status, Task } from '../types/task'

export interface TaskListFilters {
  search: string
  subject: string | 'todas'
  status: Status | 'todas'
  priority: Priority | 'todas'
}

function matchesFilters(task: Task, filters: TaskListFilters, query: string): boolean {
  if (filters.subject !== 'todas' && task.subject !== filters.subject) return false
  if (filters.status !== 'todas' && task.status !== filters.status) return false
  if (filters.priority !== 'todas' && task.priority !== filters.priority) return false
  if (query === '') return true
  return task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query)
}

// Las fechas inválidas o vacías se tratan como "sin fecha" y van al final.
function dueDateValue(task: Task): number {
  const time = new Date(task.dueDate).getTime()
  return Number.isNaN(time) ? Infinity : time
}

function compareTasks(a: Task, b: Task): number {
  if (a.favorite !== b.favorite) return a.favorite ? -1 : 1
  const aTime = dueDateValue(a)
  const bTime = dueDateValue(b)
  if (aTime === bTime) return 0
  return aTime < bTime ? -1 : 1
}

/** Devuelve las tareas a mostrar: filtradas, buscadas y ordenadas (favoritas primero, luego por fecha). */
export function getVisibleTasks(tasks: Task[], filters: TaskListFilters): Task[] {
  const query = filters.search.trim().toLowerCase()
  return tasks.filter((task) => matchesFilters(task, filters, query)).sort(compareTasks)
}

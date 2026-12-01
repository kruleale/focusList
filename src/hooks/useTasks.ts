import { useEffect, useState } from 'react'
import { ApiError, tasksApi } from '../api/tasks'
import type { NewTask, Task } from '../types/task'

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : 'Ocurrió un error inesperado.'
}

/** Estado de las tareas sincronizado con el backend. */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Carga inicial: el estado se actualiza recién cuando responde el backend.
  useEffect(() => {
    let cancelled = false
    tasksApi
      .list()
      .then((list) => !cancelled && setTasks(list))
      .catch((err: unknown) => !cancelled && setError(messageOf(err)))
      .finally(() => !cancelled && setIsLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  // Para el botón "Reintentar".
  const reload = async () => {
    setIsLoading(true)
    setError(null)
    try {
      setTasks(await tasksApi.list())
    } catch (err) {
      setError(messageOf(err))
    } finally {
      setIsLoading(false)
    }
  }

  const replace = (updated: Task) => setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))

  // Ejecuta una acción contra la API; si falla, muestra el error y lo propaga.
  const run = async <T,>(action: () => Promise<T>): Promise<T> => {
    setError(null)
    try {
      return await action()
    } catch (err) {
      setError(messageOf(err))
      throw err
    }
  }

  const addTask = (data: NewTask) => run(async () => {
    const task = await tasksApi.create(data)
    setTasks((prev) => [...prev, task])
  })

  const updateTask = (id: string, data: NewTask) => run(async () => replace(await tasksApi.update(id, data)))

  const toggleDone = (task: Task) =>
    run(async () => replace(await tasksApi.setStatus(task.id, task.status === 'completada' ? 'pendiente' : 'completada')))

  const toggleFavorite = (task: Task) => run(async () => replace(await tasksApi.setFavorite(task.id, !task.favorite)))

  const deleteTask = (id: string) => run(async () => {
    await tasksApi.remove(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  })

  return { tasks, isLoading, error, reload, addTask, updateTask, toggleDone, toggleFavorite, deleteTask }
}

export { ApiError }

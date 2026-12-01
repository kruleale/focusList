import type { NewTask, Status, Task } from '../types/task'

// En desarrollo, Vite redirige /api al backend (ver vite.config.ts).
// En producción, VITE_API_URL apunta al backend publicado.
const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api/tasks`

export class ApiError extends Error {
  readonly details: Record<string, string>
  constructor(message: string, details: Record<string, string> = {}) {
    super(message)
    this.details = details
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError('No se pudo conectar con el servidor.')
  }
  if (res.status === 204) return undefined as T
  const body: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const { error, details } = (body ?? {}) as { error?: string; details?: Record<string, string> }
    throw new ApiError(error ?? `Error ${res.status}`, details)
  }
  return body as T
}

export const tasksApi = {
  list: () => request<Task[]>(''),
  create: (data: NewTask) => request<Task>('', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: NewTask) => request<Task>(`/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  setStatus: (id: string, status: Status) =>
    request<Task>(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  setFavorite: (id: string, favorite: boolean) =>
    request<Task>(`/${id}/favorite`, { method: 'PATCH', body: JSON.stringify({ favorite }) }),
  remove: (id: string) => request<void>(`/${id}`, { method: 'DELETE' }),
}

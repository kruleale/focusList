import { useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError } from '../api/tasks'
import type { NewTask, Priority, Task } from '../types/task'

interface Props {
  /** Si viene una tarea, el formulario la edita; si no, crea una nueva. */
  editing?: Task
  onSubmit: (task: NewTask) => Promise<void>
  onCancel?: () => void
}

export function TaskForm({ editing, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(editing?.title ?? '')
  const [description, setDescription] = useState(editing?.description ?? '')
  const [subject, setSubject] = useState(editing?.subject ?? '')
  const [dueDate, setDueDate] = useState(editing?.dueDate ?? '')
  const [priority, setPriority] = useState<Priority>(editing?.priority ?? 'media')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !dueDate) {
      setError('El título y la fecha de entrega son obligatorios.')
      return
    }
    setIsSaving(true)
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), subject: subject.trim() || 'General', dueDate, priority })
      setError('')
      if (!editing) {
        setTitle('')
        setDescription('')
        setDueDate('')
      }
    } catch (err) {
      // El backend es quien tiene la última palabra sobre la validación.
      const details = err instanceof ApiError ? Object.values(err.details) : []
      setError(details.length > 0 ? details.join(' ') : 'No se pudo guardar la tarea.')
    } finally {
      setIsSaving(false)
    }
  }

  const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'

  return (
    <form onSubmit={handleSubmit} className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
      {editing && <p className="text-sm font-medium text-indigo-700">Editando tarea</p>}
      <input className={input} placeholder="Título (ej. Entregar TP2)" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={input} placeholder="Descripción (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <input className={input} placeholder="Materia" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <input className={input} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      <select className={input} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
        <option value="alta">Prioridad alta</option>
        <option value="media">Prioridad media</option>
        <option value="baja">Prioridad baja</option>
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button disabled={isSaving} className="flex-1 rounded-lg bg-indigo-600 py-2 font-medium text-white disabled:opacity-50">
          {isSaving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Agregar tarea'}
        </button>
        {editing && onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}

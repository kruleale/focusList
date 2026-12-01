import type { Task } from '../types/task'

interface Props {
  task: Task
  onToggleDone: (task: Task) => void
  onToggleFavorite: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

const priorityColor = { alta: 'bg-red-100 text-red-700', media: 'bg-amber-100 text-amber-700', baja: 'bg-green-100 text-green-700' }

export function TaskCard({ task, onToggleDone, onToggleFavorite, onEdit, onDelete }: Props) {
  const done = task.status === 'completada'
  return (
    <li className={`rounded-xl bg-white p-3 shadow-sm ${task.favorite ? 'ring-2 ring-amber-400' : ''}`}>
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-5 w-5" checked={done} onChange={() => onToggleDone(task)} />
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${done ? 'text-slate-400 line-through' : ''}`}>{task.title}</p>
          {task.description && <p className="text-sm text-slate-500">{task.description}</p>}
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <span className="rounded bg-slate-100 px-2 py-0.5">{task.subject}</span>
            <span className={`rounded px-2 py-0.5 ${priorityColor[task.priority]}`}>{task.priority}</span>
            <span className="text-slate-500">Entrega: {task.dueDate}</span>
          </div>
        </div>
        <button aria-label="Favorito" onClick={() => onToggleFavorite(task)} className="text-xl">
          {task.favorite ? '★' : '☆'}
        </button>
        <button aria-label="Editar" onClick={() => onEdit(task)} className="text-slate-500">✎</button>
        <button
          aria-label="Eliminar"
          onClick={() => window.confirm(`¿Eliminar "${task.title}"?`) && onDelete(task.id)}
          className="text-slate-400"
        >
          ✕
        </button>
      </div>
    </li>
  )
}

import type { Priority, Status } from '../types/task'

interface Props {
  subjects: string[]
  search: string
  subject: string
  status: Status | 'todas'
  priority: Priority | 'todas'
  onSearch: (v: string) => void
  onSubject: (v: string) => void
  onStatus: (v: Status | 'todas') => void
  onPriority: (v: Priority | 'todas') => void
}

export function TaskFilters(p: Props) {
  const input = 'rounded-lg border border-slate-300 px-2 py-2 text-sm'
  return (
    <div className="space-y-2">
      <input className={`${input} w-full`} placeholder="Buscar..." value={p.search} onChange={(e) => p.onSearch(e.target.value)} />
      <div className="grid grid-cols-3 gap-2">
        <select className={input} value={p.subject} onChange={(e) => p.onSubject(e.target.value)}>
          <option value="todas">Materia</option>
          {p.subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className={input} value={p.status} onChange={(e) => p.onStatus(e.target.value as Status | 'todas')}>
          <option value="todas">Estado</option>
          <option value="pendiente">Pendiente</option>
          <option value="completada">Completada</option>
        </select>
        <select className={input} value={p.priority} onChange={(e) => p.onPriority(e.target.value as Priority | 'todas')}>
          <option value="todas">Prioridad</option>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>
      </div>
    </div>
  )
}

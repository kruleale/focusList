import { useState } from 'react'
import { TaskCard } from './components/TaskCard'
import { TaskFilters } from './components/TaskFilters'
import { TaskForm } from './components/TaskForm'
import { useTasks } from './hooks/useTasks'
import { getVisibleTasks } from './utils/getVisibleTasks'
import type { Priority, Status, Task } from './types/task'

function App() {
  const { tasks, isLoading, error, reload, addTask, updateTask, toggleDone, toggleFavorite, deleteTask } = useTasks()
  const [editing, setEditing] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('todas')
  const [status, setStatus] = useState<Status | 'todas'>('todas')
  const [priority, setPriority] = useState<Priority | 'todas'>('todas')

  const subjects = [...new Set(tasks.map((t) => t.subject))].sort()

  const visibleTasks = getVisibleTasks(tasks, { search, subject, status, priority })

  return (
    <main className="mx-auto min-h-screen max-w-xl space-y-4 bg-slate-50 p-4">
      <h1 className="text-2xl font-bold text-indigo-700">FocusList</h1>
      {error && (
        <div className="flex items-center justify-between rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => void reload()} className="font-medium underline">Reintentar</button>
        </div>
      )}
      {editing ? (
        <TaskForm
          key={editing.id}
          editing={editing}
          onSubmit={async (data) => {
            await updateTask(editing.id, data)
            setEditing(null)
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <TaskForm onSubmit={addTask} />
      )}
      <TaskFilters
        subjects={subjects}
        search={search}
        subject={subject}
        status={status}
        priority={priority}
        onSearch={setSearch}
        onSubject={setSubject}
        onStatus={setStatus}
        onPriority={setPriority}
      />
      {isLoading ? (
        <p className="py-8 text-center text-slate-500">Cargando tareas…</p>
      ) : visibleTasks.length === 0 ? (
        <p className="py-8 text-center text-slate-500">No hay tareas para mostrar.</p>
      ) : (
        <ul className="space-y-2">
          {visibleTasks.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              onToggleDone={(task) => void toggleDone(task).catch(() => {})}
              onToggleFavorite={(task) => void toggleFavorite(task).catch(() => {})}
              onEdit={setEditing}
              onDelete={(id) => void deleteTask(id).catch(() => {})}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App

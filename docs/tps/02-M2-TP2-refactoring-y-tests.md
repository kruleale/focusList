# TP n° 2 — Refactoring + Tests Unitarios
**Proyecto:** FocusList (app de tareas académicas, diseñada en el TP1)
**Stack:** React + Vite + TypeScript + Tailwind + localStorage · Tests con Vitest

## 1. Funcionalidad elegida
**Filtrar, buscar y ordenar la lista de tareas.** Es lo que decide qué tareas se ven en pantalla: filtros por materia, estado y prioridad, búsqueda por texto en título o descripción, y orden con las favoritas primero y después por fecha de entrega más próxima.

## 2. Análisis (lo que se detectó)
Antes de tocar nada, se le pidió a la IA que analizara solo esta funcionalidad, usando la SPEC y el AGENTS.md del proyecto (prompt sugerido de la consigna). Encontró esto:

| Problema | Dónde |
|---|---|
| **Responsabilidades mezcladas** | `App.tsx` maneja el estado, dibuja la pantalla **y además** tiene toda la lógica de filtrado y orden. Esa lógica no se puede testear sin montar la app entera. |
| **Duplicación** | `search.trim().toLowerCase()` se recalcula dos veces por cada tarea. Los tres filtros repiten el mismo patrón `if (x !== 'todas') list = list.filter(...)`. |
| **Nombres poco claros** | `list`, `da`, `db` (que además se confunde con "database"). |
| **Función demasiado larga** | El componente `App` tenía unas 75 líneas, 30 de ellas de lógica que no es de interfaz. |
| **Oportunidad de simplificación** | Las comprobaciones de favorito y de fecha inválida (`isNaN`) usan 7 `if` que se pueden reducir. |

## 3. Mejora elegida (una sola)
**Extraer la lógica de filtrado, búsqueda y orden a una función pura `getVisibleTasks(tasks, filters)`** en `src/utils/getVisibleTasks.ts`.

- `App.tsx` queda solo con estado y pantalla: la lógica se reduce a una línea.
- La función no depende de React, así que se puede testear directamente.
- De paso, dentro de la función se resuelven la duplicación (la búsqueda se normaliza **una sola vez**) y los nombres (`matchesFilters`, `compareTasks`, `dueDateValue`, `aTime`/`bTime`).
- **El comportamiento no cambia.** Para comprobarlo, se corrieron los mismos 11 tests contra la lógica original, copiada tal cual de la versión anterior, y también pasaron todos (11/11).

## 4. Código ANTES (`src/App.tsx`)
```tsx
  const subjects = [...new Set(tasks.map((t) => t.subject))].sort()

  // filtrar, buscar y ordenar
  let list = tasks
  if (subject !== 'todas') {
    list = list.filter((t) => t.subject === subject)
  }
  if (status !== 'todas') {
    list = list.filter((t) => t.status === status)
  }
  if (priority !== 'todas') {
    list = list.filter((t) => t.priority === priority)
  }
  if (search.trim() !== '') {
    list = list.filter(
      (t) =>
        t.title.toLowerCase().includes(search.trim().toLowerCase()) ||
        t.description.toLowerCase().includes(search.trim().toLowerCase()),
    )
  }
  list = [...list].sort((a, b) => {
    if (a.favorite && !b.favorite) return -1
    if (!a.favorite && b.favorite) return 1
    const da = new Date(a.dueDate).getTime()
    const db = new Date(b.dueDate).getTime()
    if (isNaN(da) && isNaN(db)) return 0
    if (isNaN(da)) return 1
    if (isNaN(db)) return -1
    return da - db
  })
```

## 5. Código DESPUÉS
**`src/App.tsx`**: toda la lógica queda en una línea:
```tsx
  const subjects = [...new Set(tasks.map((t) => t.subject))].sort()

  const visibleTasks = getVisibleTasks(tasks, { search, subject, status, priority })
```

**`src/utils/getVisibleTasks.ts`** (nuevo):
```ts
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
```

## 6. Tests unitarios (`src/utils/getVisibleTasks.test.ts`)

| Tipo | Test | Qué valida |
|---|---|---|
| Correcto | ordena por fecha de entrega más próxima | Que la tarea que vence antes quede primera. |
| Correcto | pone las favoritas primero | Que una favorita quede arriba aunque venza más tarde. |
| Correcto | combina filtros de materia, estado y prioridad | Que solo pasen las tareas que cumplen los tres filtros a la vez. |
| Correcto | busca en título y descripción sin importar mayúsculas | Que "TP" encuentre "TP2" en el título y "tp" en la descripción. |
| Inválido | fecha vacía o mal escrita | Que no rompa y que esas tareas vayan al final. |
| Inválido | búsqueda de solo espacios | Que no filtre nada, como si la búsqueda estuviera vacía. |
| Inválido | materia que no existe | Que devuelva una lista vacía sin error. |
| Límite | lista vacía | Que devuelva `[]`. |
| Límite | dos tareas con la misma fecha | Que mantengan el orden en que se crearon (orden estable). |
| Límite | no modifica la lista original | Que ordenar no cambie el array del estado de React (si lo cambiara, sería un bug). |
| Límite | espacios alrededor de la búsqueda | Que "  tp2  " encuentre "Entregar TP2". |

```ts
import { describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import { getVisibleTasks, type TaskListFilters } from './getVisibleTasks'

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: overrides.title ?? 'id',
    title: 'Tarea',
    description: '',
    subject: 'Matemática',
    dueDate: '2026-12-01',
    priority: 'media',
    status: 'pendiente',
    favorite: false,
    createdAt: '2026-11-01T00:00:00.000Z',
    ...overrides,
  }
}

const noFilters: TaskListFilters = { search: '', subject: 'todas', status: 'todas', priority: 'todas' }
const titles = (tasks: Task[]) => tasks.map((t) => t.title)

describe('getVisibleTasks — casos correctos', () => {
  it('ordena por fecha de entrega más próxima', () => {
    const tasks = [
      makeTask({ title: 'C', dueDate: '2026-12-20' }),
      makeTask({ title: 'A', dueDate: '2026-12-01' }),
      makeTask({ title: 'B', dueDate: '2026-12-10' }),
    ]
    expect(titles(getVisibleTasks(tasks, noFilters))).toEqual(['A', 'B', 'C'])
  })

  it('pone las favoritas primero, aunque venzan más tarde', () => {
    const tasks = [
      makeTask({ title: 'Normal', dueDate: '2026-12-01' }),
      makeTask({ title: 'Favorita', dueDate: '2026-12-30', favorite: true }),
    ]
    expect(titles(getVisibleTasks(tasks, noFilters))).toEqual(['Favorita', 'Normal'])
  })

  it('combina filtros de materia, estado y prioridad', () => {
    const tasks = [
      makeTask({ title: 'Sí', subject: 'Historia', status: 'pendiente', priority: 'alta' }),
      makeTask({ title: 'Otra materia', subject: 'Física', status: 'pendiente', priority: 'alta' }),
      makeTask({ title: 'Completada', subject: 'Historia', status: 'completada', priority: 'alta' }),
      makeTask({ title: 'Baja', subject: 'Historia', status: 'pendiente', priority: 'baja' }),
    ]
    const filters: TaskListFilters = { ...noFilters, subject: 'Historia', status: 'pendiente', priority: 'alta' }
    expect(titles(getVisibleTasks(tasks, filters))).toEqual(['Sí'])
  })

  it('busca en título y descripción sin importar mayúsculas', () => {
    const tasks = [
      makeTask({ title: 'Entregar TP2' }),
      makeTask({ title: 'Estudiar', description: 'Repasar para el tp de química' }),
      makeTask({ title: 'Leer capítulo 3' }),
    ]
    expect(titles(getVisibleTasks(tasks, { ...noFilters, search: 'TP' }))).toEqual(['Entregar TP2', 'Estudiar'])
  })
})

describe('getVisibleTasks — datos inválidos', () => {
  it('manda al final las tareas con fecha vacía o mal escrita, sin romperse', () => {
    const tasks = [
      makeTask({ title: 'Sin fecha', dueDate: '' }),
      makeTask({ title: 'Fecha rota', dueDate: 'mañana' }),
      makeTask({ title: 'Con fecha', dueDate: '2026-12-05' }),
    ]
    const result = titles(getVisibleTasks(tasks, noFilters))
    expect(result[0]).toBe('Con fecha')
    expect(result).toHaveLength(3)
  })

  it('una búsqueda de solo espacios no filtra nada', () => {
    const tasks = [makeTask({ title: 'A' }), makeTask({ title: 'B' })]
    expect(getVisibleTasks(tasks, { ...noFilters, search: '   ' })).toHaveLength(2)
  })

  it('una materia que no existe devuelve una lista vacía', () => {
    const tasks = [makeTask({ title: 'A', subject: 'Matemática' })]
    expect(getVisibleTasks(tasks, { ...noFilters, subject: 'Astrología' })).toEqual([])
  })
})

describe('getVisibleTasks — casos límite', () => {
  it('con una lista vacía devuelve una lista vacía', () => {
    expect(getVisibleTasks([], noFilters)).toEqual([])
  })

  it('si dos tareas vencen el mismo día, mantiene el orden en que se crearon', () => {
    const tasks = [
      makeTask({ title: 'Primera', dueDate: '2026-12-01' }),
      makeTask({ title: 'Segunda', dueDate: '2026-12-01' }),
    ]
    expect(titles(getVisibleTasks(tasks, noFilters))).toEqual(['Primera', 'Segunda'])
  })

  it('no modifica la lista original', () => {
    const tasks = [makeTask({ title: 'B', dueDate: '2026-12-10' }), makeTask({ title: 'A', dueDate: '2026-12-01' })]
    getVisibleTasks(tasks, noFilters)
    expect(titles(tasks)).toEqual(['B', 'A'])
  })

  it('ignora espacios al principio y al final de la búsqueda', () => {
    const tasks = [makeTask({ title: 'Entregar TP2' }), makeTask({ title: 'Otra' })]
    expect(titles(getVisibleTasks(tasks, { ...noFilters, search: '  tp2  ' }))).toEqual(['Entregar TP2'])
  })
})
```

## 7. Resultado de la ejecución (`npm test`)
```
 ✓ casos correctos > ordena por fecha de entrega más próxima
 ✓ casos correctos > pone las favoritas primero, aunque venzan más tarde
 ✓ casos correctos > combina filtros de materia, estado y prioridad
 ✓ casos correctos > busca en título y descripción sin importar mayúsculas
 ✓ datos inválidos > manda al final las tareas con fecha vacía o mal escrita, sin romperse
 ✓ datos inválidos > una búsqueda de solo espacios no filtra nada
 ✓ datos inválidos > una materia que no existe devuelve una lista vacía
 ✓ casos límite > con una lista vacía devuelve una lista vacía
 ✓ casos límite > si dos tareas vencen el mismo día, mantiene el orden en que se crearon
 ✓ casos límite > no modifica la lista original
 ✓ casos límite > ignora espacios al principio y al final de la búsqueda
 Test Files  1 passed (1)
      Tests  11 passed (11)
```

**Antes del refactoring** (mismos tests contra la lógica original): `Tests 11 passed (11)`
**Después del refactoring:** `Tests 11 passed (11)`
Además, `npm run build` (que incluye el chequeo de tipos de TypeScript) compila sin errores.

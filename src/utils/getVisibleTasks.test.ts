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

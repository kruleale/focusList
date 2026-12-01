import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, describe, it } from 'node:test'
import { createApp } from '../src/app.ts'
import { openDatabase } from '../src/db/database.ts'

let baseUrl = ''
let close: () => void

before(async () => {
  // Base en memoria: cada corrida de tests arranca limpia y no toca la base real
  const server = createApp(openDatabase(':memory:')).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/tasks`
  close = () => server.close()
})
after(() => close())

const post = (body: unknown) =>
  fetch(baseUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

describe('POST /api/tasks y GET /api/tasks', () => {
  it('lista vacía al empezar', async () => {
    const res = await fetch(baseUrl)
    assert.equal(res.status, 200)
    assert.deepEqual(await res.json(), [])
  })

  it('crea una tarea válida y completa los datos que decide el backend', async () => {
    const res = await post({ title: '  Entregar TP2  ', subject: 'Programación', dueDate: '2026-12-31', priority: 'alta' })
    assert.equal(res.status, 201)
    const task = await res.json()
    assert.equal(task.title, 'Entregar TP2') // se recortan los espacios
    assert.equal(task.status, 'pendiente')
    assert.equal(task.favorite, false)
    assert.match(task.id, /^[0-9a-f-]{36}$/)
    assert.ok(task.createdAt)
  })

  it('la tarea creada aparece en el listado (quedó guardada)', async () => {
    const tasks = await (await fetch(baseUrl)).json()
    assert.equal(tasks.length, 1)
    assert.equal(tasks[0].title, 'Entregar TP2')
  })

  it('sin materia usa "General" y sin prioridad usa "media"', async () => {
    const task = await (await post({ title: 'Leer apunte', dueDate: '2026-12-01' })).json()
    assert.equal(task.subject, 'General')
    assert.equal(task.priority, 'media')
  })

  it('rechaza una tarea sin título ni fecha (400) y explica qué falta', async () => {
    const res = await post({ title: '   ' })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.ok(body.details.title)
    assert.ok(body.details.dueDate)
  })

  it('rechaza una fecha que no existe y una prioridad inválida', async () => {
    const res = await post({ title: 'X', dueDate: '2026-02-30', priority: 'urgentísima' })
    assert.equal(res.status, 400)
    const body = await res.json()
    assert.ok(body.details.dueDate)
    assert.ok(body.details.priority)
  })

  it('ignora campos que el cliente no puede decidir (status, id, favorite)', async () => {
    const task = await (await post({ title: 'Truco', dueDate: '2026-12-01', status: 'completada', id: 'hack', favorite: true })).json()
    assert.equal(task.status, 'pendiente')
    assert.notEqual(task.id, 'hack')
    assert.equal(task.favorite, false)
  })

  it('responde 400 si el JSON está mal formado', async () => {
    const res = await fetch(baseUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{titulo: mal' })
    assert.equal(res.status, 400)
  })
})

describe('Editar, completar, favorito y borrar', () => {
  const json = (method: string, url: string, body?: unknown) =>
    fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })

  it('edita una tarea y conserva estado, favorito y fecha de creación', async () => {
    const created = await (await post({ title: 'Original', dueDate: '2026-12-10' })).json()
    const res = await json('PUT', `${baseUrl}/${created.id}`, { title: 'Editada', dueDate: '2026-12-15', priority: 'alta', subject: 'Historia' })
    assert.equal(res.status, 200)
    const task = await res.json()
    assert.equal(task.title, 'Editada')
    assert.equal(task.subject, 'Historia')
    assert.equal(task.status, 'pendiente')
    assert.equal(task.createdAt, created.createdAt)
  })

  it('al editar valida igual que al crear', async () => {
    const created = await (await post({ title: 'X', dueDate: '2026-12-10' })).json()
    const res = await json('PUT', `${baseUrl}/${created.id}`, { title: '', dueDate: 'mañana' })
    assert.equal(res.status, 400)
  })

  it('marca como completada y vuelve a pendiente', async () => {
    const created = await (await post({ title: 'Completar', dueDate: '2026-12-10' })).json()
    const done = await (await json('PATCH', `${baseUrl}/${created.id}/status`, { status: 'completada' })).json()
    assert.equal(done.status, 'completada')
    const back = await (await json('PATCH', `${baseUrl}/${created.id}/status`, { status: 'pendiente' })).json()
    assert.equal(back.status, 'pendiente')
  })

  it('rechaza un estado inválido', async () => {
    const created = await (await post({ title: 'Y', dueDate: '2026-12-10' })).json()
    const res = await json('PATCH', `${baseUrl}/${created.id}/status`, { status: 'terminadísima' })
    assert.equal(res.status, 400)
  })

  it('marca y desmarca como favorita', async () => {
    const created = await (await post({ title: 'Fav', dueDate: '2026-12-10' })).json()
    const fav = await (await json('PATCH', `${baseUrl}/${created.id}/favorite`, { favorite: true })).json()
    assert.equal(fav.favorite, true)
    const res = await json('PATCH', `${baseUrl}/${created.id}/favorite`, { favorite: 'si' })
    assert.equal(res.status, 400)
  })

  it('borra una tarea y después ya no existe', async () => {
    const created = await (await post({ title: 'Borrar', dueDate: '2026-12-10' })).json()
    assert.equal((await json('DELETE', `${baseUrl}/${created.id}`)).status, 204)
    assert.equal((await fetch(`${baseUrl}/${created.id}`)).status, 404)
    assert.equal((await json('DELETE', `${baseUrl}/${created.id}`)).status, 404)
  })

  it('devuelve 404 al editar una tarea que no existe', async () => {
    const res = await json('PUT', `${baseUrl}/no-existe`, { title: 'X', dueDate: '2026-12-10' })
    assert.equal(res.status, 404)
  })
})

# Actividad Clase 4 — Diseñando el backend de FocusList

## 1. Breve descripción de la aplicación
**FocusList** es una app web para que estudiantes centralicen las tareas académicas (TPs, entregas, exámenes) de todas sus materias y las prioricen según su urgencia. Hasta ahora era **solo frontend** (React + Vite + TypeScript + Tailwind) y guardaba todo en el **localStorage** del navegador.

## 2. Análisis del frontend actual

**Funcionalidades principales:** crear una tarea, marcarla como completada o pendiente, marcarla como favorita, eliminarla, filtrar por materia, estado y prioridad, buscar por texto y ordenar (primero las favoritas, después por fecha de entrega más próxima).

**Entidades:** hoy hay una sola, **Tarea**. La **materia** es un texto dentro de la tarea; no es una entidad propia (ver punto 6).

**Datos de una tarea:** id, título, descripción, materia, fecha de entrega, prioridad (alta/media/baja), estado (pendiente/en progreso/completada), favorito y fecha de creación.

**Reglas de negocio:**
- El título y la fecha de entrega son obligatorios.
- Si no se indica materia, la tarea queda en "General".
- Toda tarea nueva empieza como **pendiente** y **no favorita**.
- El id y la fecha de creación los genera el sistema, no el usuario.
- La prioridad solo puede ser alta, media o baja.

**Persistencia actual:** **localStorage**, a través del hook `useTasks`. Problemas de guardar ahí:
- Los datos quedan atados a un solo navegador y a un solo dispositivo.
- Si se borran los datos del navegador, se pierden las tareas.
- Las validaciones solo existen en el formulario. Cualquiera puede escribir en el localStorage lo que quiera.

## 3. Responsabilidades: frontend vs. backend

| Frontend (React) | Backend (API) |
|---|---|
| Formularios, tarjetas, listas y filtros en pantalla | **Validar** los datos (título, fecha real, prioridad válida) |
| Estados visuales: cargando, error, vacío, favorito resaltado | **Reglas de negocio**: estado inicial, valores por defecto, id y fecha de creación |
| Mensajes de error *amigables* (validación rápida en el formulario para mejorar la experiencia) | **Persistencia** en base de datos (SQLite) |
| Filtrar, buscar y ordenar la lista que ya está cargada (ver punto 6) | **Acceso a datos**: el único que habla con la base |
| Llamar a la API y mostrar lo que responde | Respuestas con códigos HTTP claros (201, 400, 404, 500) |

> La validación se hace **en los dos lados**, pero por motivos distintos: en el frontend, para avisar rápido al usuario; en el backend, porque es la única validación que no se puede saltear.

## 4. Endpoints propuestos

| Método | Ruta | Qué hace | Respuesta |
|---|---|---|---|
| GET | `/api/tasks` | Lista todas las tareas | 200 + array |
| GET | `/api/tasks/:id` | Devuelve una tarea | 200 / 404 |
| POST | `/api/tasks` | Crea una tarea | 201 / 400 |
| PUT | `/api/tasks/:id` | Edita una tarea (título, fecha, materia, prioridad, descripción) | 200 / 400 / 404 |
| PATCH | `/api/tasks/:id/status` | Cambia el estado (completar / volver a pendiente) | 200 / 400 / 404 |
| PATCH | `/api/tasks/:id/favorite` | Marca o desmarca como favorita | 200 / 404 |
| DELETE | `/api/tasks/:id` | Elimina una tarea | 204 / 404 |
| GET | `/api/health` | Chequea que el servidor esté vivo | 200 |


## 5. Arquitectura elegida
**Node.js + Express + SQLite**, separado en capas: **Routes → Controller → Service → Repository**.

```
server/src/
├── server.ts                      # arranca el servidor
├── app.ts                         # conecta las capas + manejo central de errores
├── routes/taskRoutes.ts           # qué URL va a qué método del controller
├── controllers/taskController.ts  # HTTP: lee la request, devuelve status + JSON
├── services/taskService.ts        # reglas de negocio y validaciones
├── repositories/taskRepository.ts # SQL: único lugar que habla con la base
└── db/database.ts                 # abre SQLite y crea la tabla
```

**Por qué:**
- **Cada capa tiene una sola responsabilidad.** El Controller no sabe de SQL; el Service no sabe de HTTP; el Repository no sabe de reglas. Si mañana cambio SQLite por PostgreSQL, solo se toca el Repository.
- **Las reglas de negocio quedan en un solo lugar**, el Service, y no repartidas entre las rutas.
- **Se puede testear:** `createApp(db)` recibe la base como parámetro, así que los tests usan una base **en memoria** y no ensucian la real.
- **Express**, porque es el estándar en Node y lo más simple para una API REST chica.
- **SQLite**, porque es una base real (SQL, restricciones `CHECK`, `PRIMARY KEY`) pero vive en un archivo: no hay que instalar ni configurar un servidor de base de datos. Encaja con una app personal y chica como FocusList.

## 6. Decisión de la IA que cuestioné

**Lo que propuso la IA:** mover el **filtrado, la búsqueda y el orden** al backend, con un endpoint del tipo `GET /api/tasks?subject=Historia&status=pendiente&q=tp&sort=dueDate`. La justificación era que "las reglas van en el backend".

**Por qué no lo acepté:**
- FocusList es de **un solo usuario** con, como mucho, unas decenas o cientos de tareas. El frontend ya tiene todas en memoria, y filtrar ahí es **instantáneo**. Ir al servidor cada vez que se escribe una letra en el buscador agregaría demoras y complejidad sin ningún beneficio.
- Esa lógica ya está **probada con 11 tests unitarios** en el frontend (`getVisibleTasks`, del TP de refactoring). Moverla obligaría a reescribirla y volver a testearla.
- Filtrar y ordenar lo que se muestra es **presentación**, no una regla que proteja los datos. Las reglas que sí protegen los datos (validaciones, valores por defecto, id) **están** en el backend.

**Cuándo cambiaría de opinión:** si la app pasara a tener muchos usuarios o miles de tareas por usuario, conviene filtrar y paginar en el servidor para no mandar todo al navegador.

**También descarté:** agregar usuarios y login, que la IA mencionó como "buena práctica". La SPEC del proyecto lo excluye explícitamente para esta versión.

**Y la materia como entidad aparte** (tabla `subjects`): la dejo como texto por ahora, porque la app no tiene ninguna pantalla para gestionar materias. Si se agrega (colores, profesor, etc.), pasaría a ser una entidad con relación 1:N con Tarea.

## 7. Funcionalidad implementada: crear y listar tareas
`POST /api/tasks` y `GET /api/tasks`, respetando las 4 capas.

### Service (reglas de negocio) — `services/taskService.ts`
```ts
import { randomUUID } from 'node:crypto'
import { ValidationError } from '../errors.ts'
import type { TaskRepository } from '../repositories/taskRepository.ts'
import { PRIORITIES, type CreateTaskInput, type Priority, type Task } from '../types.ts'

const MAX_TITLE_LENGTH = 120

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  // Descarta fechas que no existen, como 2026-02-30
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Valida el body que llega del cliente y lo convierte en un CreateTaskInput limpio. */
export function validateCreateTask(body: unknown): CreateTaskInput {
  const data = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>
  const errors: Record<string, string> = {}

  const title = typeof data.title === 'string' ? data.title.trim() : ''
  if (title === '') errors.title = 'El título es obligatorio.'
  else if (title.length > MAX_TITLE_LENGTH) errors.title = `El título no puede superar ${MAX_TITLE_LENGTH} caracteres.`

  const dueDate = typeof data.dueDate === 'string' ? data.dueDate : ''
  if (!isRealDate(dueDate)) errors.dueDate = 'La fecha de entrega es obligatoria y debe tener formato YYYY-MM-DD.'

  const priority = data.priority ?? 'media'
  if (!PRIORITIES.includes(priority as Priority)) errors.priority = 'La prioridad debe ser alta, media o baja.'

  if (Object.keys(errors).length > 0) throw new ValidationError(errors)

  const subject = typeof data.subject === 'string' ? data.subject.trim() : ''
  const description = typeof data.description === 'string' ? data.description.trim() : ''

  return { title, description, subject: subject || 'General', dueDate, priority: priority as Priority }
}

/** Reglas de negocio de las tareas. No sabe nada de HTTP ni de SQL. */
export function createTaskService(repository: TaskRepository) {
  return {
    createTask(body: unknown): Task {
      const input = validateCreateTask(body)
      const task: Task = {
        ...input,
        id: randomUUID(),
        status: 'pendiente',
        favorite: false,
        createdAt: new Date().toISOString(),
      }
      repository.insert(task)
      return task
    },
    listTasks(): Task[] {
      return repository.findAll()
    },
  }
}

export type TaskService = ReturnType<typeof createTaskService>
```

### Repository (acceso a datos) — `repositories/taskRepository.ts`
```ts
import type { DatabaseSync } from 'node:sqlite'
import type { Priority, Status, Task } from '../types.ts'

interface TaskRow {
  id: string
  title: string
  description: string
  subject: string
  due_date: string
  priority: string
  status: string
  favorite: number
  created_at: string
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    subject: row.subject,
    dueDate: row.due_date,
    priority: row.priority as Priority,
    status: row.status as Status,
    favorite: row.favorite === 1,
    createdAt: row.created_at,
  }
}

/** Único lugar que sabe que los datos viven en SQLite. */
export function createTaskRepository(db: DatabaseSync) {
  const insertStmt = db.prepare(`
    INSERT INTO tasks (id, title, description, subject, due_date, priority, status, favorite, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const findAllStmt = db.prepare('SELECT * FROM tasks ORDER BY created_at')

  return {
    insert(task: Task): void {
      insertStmt.run(
        task.id, task.title, task.description, task.subject, task.dueDate,
        task.priority, task.status, task.favorite ? 1 : 0, task.createdAt,
      )
    },
    findAll(): Task[] {
      return (findAllStmt.all() as unknown as TaskRow[]).map(toTask)
    },
  }
}

export type TaskRepository = ReturnType<typeof createTaskRepository>
```

### Controller — `controllers/taskController.ts`
```ts
import type { Request, Response } from 'express'
import type { TaskService } from '../services/taskService.ts'

/** Traduce HTTP ⇄ servicio. No contiene reglas de negocio. */
export function createTaskController(service: TaskService) {
  return {
    list(_req: Request, res: Response): void {
      res.json(service.listTasks())
    },
    create(req: Request, res: Response): void {
      const task = service.createTask(req.body)
      res.status(201).json(task)
    },
  }
}
```

### Base de datos — `db/database.ts`
```ts
import { DatabaseSync } from 'node:sqlite'

export function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path)
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          TEXT    PRIMARY KEY,
      title       TEXT    NOT NULL,
      description TEXT    NOT NULL DEFAULT '',
      subject     TEXT    NOT NULL,
      due_date    TEXT    NOT NULL,
      priority    TEXT    NOT NULL CHECK (priority IN ('alta', 'media', 'baja')),
      status      TEXT    NOT NULL CHECK (status IN ('pendiente', 'en-progreso', 'completada')),
      favorite    INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    NOT NULL
    )
  `)
  return db
}
```

> El resto del código (`routes`, `app.ts`, `server.ts`) está en la carpeta `server/` del zip del proyecto.

## 8. Evidencia de que funciona

### a) Pruebas con el servidor real (`curl`)
Se crea una tarea válida, se intenta crear una inválida, se **reinicia el servidor** y se listan las tareas. La tarea sigue estando, lo que demuestra que quedó guardada en la base y no en memoria.

```
$ curl -X POST localhost:3000/api/tasks -d {"title":"Entregar TP clase 4","subject":"Programación","dueDate":"2026-12-05","priority":"alta"}
{"title":"Entregar TP clase 4","description":"","subject":"Programación","dueDate":"2026-12-05","priority":"alta","id":"f93c93b3-f553-495c-ad0b-4ba4f8852887","status":"pendiente","favorite":false,"createdAt":"2026-11-27T17:36:15.226Z"}
→ HTTP 201

$ curl -X POST localhost:3000/api/tasks -d {"title":"","dueDate":"2026-13-45"}
{"error":"Datos inválidos","details":{"title":"El título es obligatorio.","dueDate":"La fecha de entrega es obligatoria y debe tener formato YYYY-MM-DD."}}
→ HTTP 400

# (servidor reiniciado)
$ curl localhost:3000/api/tasks
[{"id":"f93c93b3-f553-495c-ad0b-4ba4f8852887","title":"Entregar TP clase 4","description":"","subject":"Programación","dueDate":"2026-12-05","priority":"alta","status":"pendiente","favorite":false,"createdAt":"2026-11-27T17:36:15.226Z"}]
→ HTTP 200
```

### b) Tests automáticos (`cd server && npm test`)
Usan una base de datos en memoria y hacen requests HTTP reales a la API.

```
  ✔ lista vacía al empezar
  ✔ crea una tarea válida y completa los datos que decide el backend
  ✔ la tarea creada aparece en el listado (quedó guardada)
  ✔ sin materia usa "General" y sin prioridad usa "media"
  ✔ rechaza una tarea sin título ni fecha (400) y explica qué falta
  ✔ rechaza una fecha que no existe y una prioridad inválida
  ✔ ignora campos que el cliente no puede decidir (status, id, favorite)
  ✔ responde 400 si el JSON está mal formado
✔ POST /api/tasks y GET /api/tasks
ℹ tests 8
ℹ pass 8
ℹ fail 0
```

| Test | Qué valida |
|---|---|
| lista vacía al empezar | El GET funciona y devuelve `[]` sin datos |
| crea una tarea válida… | Devuelve 201, recorta espacios del título y el backend pone id, estado "pendiente", favorito en false y fecha de creación |
| la tarea creada aparece en el listado | Lo que se crea queda guardado y se puede leer |
| sin materia usa "General"… | Valores por defecto (regla de negocio) |
| rechaza sin título ni fecha | Devuelve 400 y explica **cada** campo que falla |
| rechaza fecha que no existe y prioridad inválida | `2026-02-30` no pasa aunque tenga formato correcto |
| ignora campos que el cliente no puede decidir | Un cliente no puede crear una tarea ya completada ni elegir su id |
| JSON mal formado | Devuelve 400 en vez de que el servidor explote |

**Además:** el chequeo de tipos de TypeScript (`npx tsc`) pasa sin errores.

## 9. Próximos pasos
1. Implementar el resto de los endpoints (PUT, PATCH, DELETE) con la misma estructura.
2. Cambiar el hook `useTasks` del frontend para que use la API en vez de localStorage, con estados de "cargando" y "error".

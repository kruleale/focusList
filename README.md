# FocusList

Aplicación web para que estudiantes centralicen las tareas académicas de todas sus materias (TPs, entregas, exámenes) y las prioricen según su urgencia.

Proyecto final de **Generación T · Stage 2**. Reúne lo trabajado durante el curso: diseño con SPEC, desarrollo con agentes de IA, refactoring y tests, backend en capas, base de datos y un subagente revisor de código medido con casos de prueba.

## Funcionalidades

- Crear, editar, eliminar y completar tareas.
- Asociar cada tarea a una materia, con fecha de entrega y prioridad.
- Filtrar por materia, estado y prioridad, y buscar por texto.
- Orden automático: primero las favoritas, después por fecha de entrega más próxima.
- Marcar tareas como favoritas para destacarlas.

## Tecnología

| Parte | Stack |
|---|---|
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express, en capas: Routes → Controller → Service → Repository |
| Base de datos | SQLite (`node:sqlite`) |
| Tests | Vitest (frontend) y `node:test` (backend) |
| Agente | Subagente revisor de Cursor en `.cursor/agents/revisor.md` |

## Cómo correrlo

Requiere **Node.js 24 o superior** (el backend usa `node:sqlite` y corre TypeScript directo con Node).

```bash
# 1. Backend (terminal 1)
cd server
npm install
npm start            # API en http://localhost:3000

# 2. Frontend (terminal 2)
npm install
npm run dev          # App en http://localhost:5173
```

En desarrollo, Vite redirige `/api` al backend, así que no hace falta configurar nada más.

### Tests

```bash
npm test                 # frontend: filtros, búsqueda y orden (11 tests)
cd server && npm test    # backend: endpoints y validaciones (15 tests)
```

## API

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/tasks` | Lista todas las tareas |
| GET | `/api/tasks/:id` | Devuelve una tarea |
| POST | `/api/tasks` | Crea una tarea (201 / 400) |
| PUT | `/api/tasks/:id` | Edita título, descripción, materia, fecha y prioridad |
| PATCH | `/api/tasks/:id/status` | Cambia el estado |
| PATCH | `/api/tasks/:id/favorite` | Marca o desmarca como favorita |
| DELETE | `/api/tasks/:id` | Elimina una tarea (204 / 404) |
| GET | `/api/health` | Chequeo de que el servidor está vivo |

### Variables de entorno (backend)

| Variable | Para qué | Por defecto |
|---|---|---|
| `PORT` | Puerto de la API | `3000` |
| `DB_PATH` | Archivo de la base SQLite | `data/focuslist.db` |
| `FRONTEND_URL` | Origen permitido por CORS cuando el frontend se publica en otro dominio | (sin CORS) |

En el frontend, `VITE_API_URL` indica la dirección del backend cuando se publica.

## Estructura

```
├── SPEC.md                 qué se construye y con qué restricciones
├── AGENTS.md               reglas para trabajar el proyecto con agentes de IA
├── .cursor/agents/         subagente revisor de código
├── src/                    frontend
│   ├── api/                cliente HTTP de la API
│   ├── components/         TaskForm, TaskCard, TaskFilters
│   ├── hooks/useTasks.ts   estado sincronizado con el backend
│   └── utils/              lógica pura y testeada (getVisibleTasks)
├── server/                 backend
│   ├── src/routes · controllers · services · repositories · db
│   └── test/
└── docs/tps/               trabajos prácticos del curso
```

## Trabajos prácticos

| # | Trabajo | Documento |
|---|---|---|
| 1 | Módulo 1 · TP1 — Anti-Vibe-Coding Challenge | [docs/tps/00a-M1-TP1-anti-vibe-coding-challenge.md](docs/tps/00a-M1-TP1-anti-vibe-coding-challenge.md) |
| 2 | Módulo 1 · TP2 — Diseñando un equipo de agentes IA | [docs/tps/00b-M1-TP2-equipo-de-agentes-ia.md](docs/tps/00b-M1-TP2-equipo-de-agentes-ia.md) |
| 3 | Módulo 1 · TP3 — Diseñando una automatización con IA | [docs/tps/00c-M1-TP3-automatizacion-con-ia.md](docs/tps/00c-M1-TP3-automatizacion-con-ia.md) |
| 4 | Módulo 1 · Mi primer AGENTS.md | [docs/tps/00d-M1-mi-primer-AGENTS.md](docs/tps/00d-M1-mi-primer-AGENTS.md) |
| 5 | Módulo 2 · TP1 — Diseñá tu propia aplicación (SPEC de FocusList) | [docs/tps/01-M2-TP1-diseño-de-la-app.md](docs/tps/01-M2-TP1-diseño-de-la-app.md) |
| 6 | Módulo 2 · TP2 — Refactoring + tests unitarios | [docs/tps/02-M2-TP2-refactoring-y-tests.md](docs/tps/02-M2-TP2-refactoring-y-tests.md) |
| 7 | Módulo 2 · TP3 — Diseño de la base de datos de Multiverse | [docs/tps/03-M2-TP3-base-de-datos-multiverse.md](docs/tps/03-M2-TP3-base-de-datos-multiverse.md) |
| 8 | Módulo 3 · Clase 4 — Diseñando el backend | [docs/tps/04-M3-clase04-diseño-del-backend.md](docs/tps/04-M3-clase04-diseño-del-backend.md) |
| 9 | Módulo 3 · Clase 11 — Analizar antes de pedir | [docs/tps/05-M3-clase11-analizar-antes-de-pedir.md](docs/tps/05-M3-clase11-analizar-antes-de-pedir.md) |
| 10 | Módulo 3 · Clase 17 — Mejorá el agente | [docs/tps/06-M3-clase17-mejorá-el-agente.md](docs/tps/06-M3-clase17-mejorá-el-agente.md) |
| 11 | Módulo 3 · Clase 19 — Medí tu revisor | [docs/tps/07-M3-clase19-medí-tu-revisor.md](docs/tps/07-M3-clase19-medí-tu-revisor.md) |

Las salidas completas de las corridas del revisor están en `docs/tps/evidencia/`.

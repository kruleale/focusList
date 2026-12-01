# AGENTS.md — FocusList

## Proyecto
App web para que estudiantes organicen tareas académicas por materia. La SPEC completa está en `SPEC.md`.

## Stack
React + Vite + TypeScript, Tailwind CSS, localStorage. Tests con Vitest.

## Comandos
- `npm run dev` — levantar la app
- `npm run build` — compilar (incluye chequeo de tipos)
- `npm test` — correr los tests unitarios

## Convenciones
- Componentes en PascalCase, variables y funciones en camelCase.
- TypeScript estricto, sin `any`.
- Componentes chicos y con una sola responsabilidad.
- La lógica que no depende de React va en funciones puras dentro de `src/utils/`, para poder testearla.
- Comentarios solo donde el código no se explique solo.

## Reglas para el agente
- No agregar backend, autenticación ni librerías de estado global.
- No agregar dependencias sin pedir permiso.
- Antes de un cambio grande, proponer el plan y esperar aprobación.
- Un refactoring no puede cambiar el comportamiento: correr `npm test` antes de dar algo por terminado.

## Backend (`server/`)
- Node + Express + SQLite (`node:sqlite`), TypeScript ejecutado directo por Node.
- Capas: `routes` → `controllers` → `services` → `repositories`. Las reglas de negocio van solo en `services`; el SQL solo en `repositories`.
- `cd server && npm start` levanta la API en http://localhost:3000. `npm test` corre los tests.

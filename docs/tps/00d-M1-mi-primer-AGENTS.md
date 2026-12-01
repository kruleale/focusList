# AGENTS.md

## Project
TaskFlow — app web en React + TypeScript para gestión de tareas personales
y de equipo (crear, asignar, priorizar y marcar tareas como completadas).
Backend en Node.js/Express con base de datos PostgreSQL.

## Commands
- `npm install` — instalar dependencias
- `npm run dev` — levantar el entorno de desarrollo (front + back)
- `npm run build` — generar el build de producción
- `npm run lint` — correr ESLint
- `npm run test` — correr la suite de tests (Vitest)
- `npm run typecheck` — verificar tipos con TypeScript

## Code style
- Nombres claros y descriptivos, sin abreviaturas raras.
- Componentes de React: `PascalCase` (ej. `TaskCard.tsx`).
- Variables y funciones: `camelCase`.
- Archivos que no son componentes (hooks, utils): `camelCase`.
- No usar `any`; si el tipo es incierto, usar `unknown` y validar.
- Componentes pequeños y con una sola responsabilidad (máx. ~150 líneas).
- Preferir funciones puras y evitar estado global innecesario.
- Estilos con Tailwind CSS; evitar CSS inline salvo casos puntuales.
- Un archivo de test junto a cada módulo relevante (`*.test.ts(x)`).
- Comentarios solo cuando el código no se explica solo (evitar obviedades).

## Agent behavior

### Qué puede hacer el agente sin pedir permiso
- Leer cualquier archivo del repositorio para entender el contexto.
- Crear, editar o refactorizar código dentro de `src/` siguiendo el
  estilo de este documento.
- Escribir y correr tests para el código que modifica.
- Correr `lint`, `typecheck` y `test` para validar sus propios cambios.
- Corregir errores de tipado, bugs menores y warnings de lint.
- Actualizar documentación (`README.md`, comentarios) cuando cambia el
  comportamiento del código.
- Instalar dependencias ya aprobadas o de desarrollo (linters, tipos).

### Qué NO debe hacer sin permiso explícito
- No hacer `git push`, ni mergear ni cerrar Pull Requests.
- No borrar archivos, carpetas o ramas del repositorio.
- No modificar `.env`, credenciales, secretos ni archivos de configuración
  de infraestructura (`docker-compose.yml`, CI/CD).
- No agregar ni actualizar dependencias de producción sin justificar el
  motivo y pedir confirmación.
- No cambiar el esquema de la base de datos (migraciones) sin avisar.
- No modificar la lógica de autenticación/autorización sin revisión humana.
- No hacer cambios masivos o reescrituras grandes de arquitectura sin
  proponerlos antes y esperar aprobación.
- No exponer ni loguear datos sensibles de usuarios (emails, contraseñas,
  tokens) en consola, logs o commits.

## Cuándo pedir ayuda a una persona
- Si un test falla y no es evidente por qué.
- Si hay que tomar una decisión de diseño/arquitectura no cubierta acá.
- Si un cambio requiere tocar código fuera de `src/` (infra, CI, DB).

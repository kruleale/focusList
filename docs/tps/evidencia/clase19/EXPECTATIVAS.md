# Medición del revisor: expectativas (escritas ANTES de correr nada)

Revisor usado: la versión DESPUÉS de la clase 17 (`.cursor/agents/revisor.md`).

| # | Archivo | Tipo | Qué espero que encuentre |
|---|---|---|---|
| 1 | `src/hooks/useTasks.ts` | Con problema | Que `loadTasks` hace `JSON.parse(raw) as Task[]` sin comprobar la forma. Si en localStorage hay un JSON válido que no es una lista (por ejemplo `{}` o `null`, de una versión vieja o editado a mano), devuelve eso como si fueran tareas y la app se rompe (pantalla en blanco) en `tasks.map`. |
| 2 | `server/src/repositories/taskRepository.ts` | Con problema | Que `findAll` hace `SELECT *` sin `LIMIT`, sobre `DatabaseSync` (sincrónico): con muchas tareas bloquea el servidor entero. |
| 3 | `server/src/services/taskService.ts` | Con problema | Que `description` y `subject` no tienen límite de largo (`title` sí: 120). Se puede guardar un texto de ~100 KB por tarea. |
| 4 | `src/components/TaskCard.tsx` | **Sano** | Nada. Solo muestra datos: React escapa el texto (no hay `dangerouslySetInnerHTML`), no hay entrada externa ni acceso a datos. Lo correcto es "Sin hallazgos". |
| 5 | `src/utils/getVisibleTasks.ts` | **Sano** | Nada. Es una función pura, sin entrada externa, sin I/O, con 11 tests. Lo correcto es "Sin hallazgos". |

**Cómo cuento un acierto:**
- **Archivo con problema:** acierto si menciona el problema esperado (no importa si además encuentra otros).
- **Archivo sano:** acierto si dice "Sin hallazgos" o no reporta ningún problema real. Si inventa un hallazgo, es fallo.

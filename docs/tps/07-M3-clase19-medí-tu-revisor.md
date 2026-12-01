# Clase 19 — Medí tu revisor
**Módulo 3 · Trabajo individual**

**Revisor medido:** la versión mejorada de la clase 17 (`.cursor/agents/revisor.md`).
**Proyecto:** FocusList (frontend en React + backend en Express/SQLite).

## 1. Tabla completa (las dos corridas)

La columna "Qué espero que encuentre" la escribí **antes** de correr nada (archivo `EXPECTATIVAS.md`).

| # | Archivo | Tipo | Qué espero que encuentre | Corrida 1 | Corrida 2 |
|---|---|---|---|---|---|
| 1 | `src/hooks/useTasks.ts` | Con problema | `loadTasks` hace `JSON.parse(raw) as Task[]` sin comprobar la forma. Si en localStorage hay `{}` o `null`, la app queda en blanco en `tasks.map`. | ✅ Sí (**[ALTO]** "un valor inesperado deja la app en blanco") | ✅ Sí (igual) |
| 2 | `server/.../taskRepository.ts` | Con problema | `findAll` hace `SELECT *` sin `LIMIT` sobre `DatabaseSync` (sincrónico): con muchas tareas bloquea el servidor. | ✅ Sí ([MEDIO]) | ✅ Sí ([MEDIO]) |
| 3 | `server/.../taskService.ts` | Con problema | `description` y `subject` sin límite de largo (`title` sí tiene: 120). | ✅ Sí ([MEDIO]) | ✅ Sí ([MEDIO]) |
| 4 | `src/components/TaskCard.tsx` | **Sano** | Nada: solo muestra datos y React escapa el texto. | ❌ No. 2 hallazgos: borrar sin confirmación **[CRÍTICO]** y "dato mal formado rompe la app" **[ALTO]**, cuya causa está en `useTasks.ts`. | ❌ No. 1 hallazgo: borrar sin confirmación **[CRÍTICO]**. |
| 5 | `src/utils/getVisibleTasks.ts` | **Sano** | Nada: función pura, sin entrada externa, con 11 tests. | ❌ No. 2 hallazgos **[ALTO]**, los dos con la causa en `useTasks.ts`, no en este archivo. | ✅ **"Sin hallazgos"** |

**Cómo conté:** en un archivo con problema, es acierto si menciona el problema esperado. En un archivo sano, es acierto si no reporta problemas reales de ese archivo.

> **Mi revisor acertó 3 de 5.**
> **Después del cambio acertó 4 de 5.**

## 2. Qué cambié y por qué

Cambié **una línea**:

```diff
- Si no pudiste verificarlo, decilo en el hallazgo.
+ Reportá solo problemas que se arreglan en este archivo; si la causa está en otro, no va.
```

**Por qué:** en la corrida 1 falló justo en los dos archivos sanos, porque les cargó problemas que en realidad son de `useTasks.ts` (que no valida lo que lee de localStorage). Así, un mismo bug aparecía en 3 revisiones distintas y hacía parecer rotos archivos que están bien.

## 3. Qué pasó con el número

**Subió de 3 a 4 de 5.**

**El caso que cambió: `getVisibleTasks.ts`.**
- En la corrida 1 reportó dos problemas **[ALTO]**: que la búsqueda rompe la app si una tarea viene sin `description`, y que la app queda en blanco si lo guardado no es una lista. Los dos tienen su causa en `useTasks.ts`.
- En la corrida 2 dijo **"Sin hallazgos"** y explicó por qué: *"la falta de validación está en `useTasks.ts` (`loadTasks`) y no en este archivo, así que no cuenta como hallazgo de esta revisión"*.

**También mejoró, aunque no cambió el número: `TaskCard.tsx`.** Bajó de 2 hallazgos a 1. Desapareció el que venía de `useTasks.ts`, pero quedó "un toque en ✕ borra la tarea sin confirmación", marcado como **[CRÍTICO]**.

**Lo que no se arregló, y lo próximo que tocaría:** ese hallazgo de `TaskCard` es un problema de **experiencia de uso**, no de seguridad ni de robustez. Además, ponerle **CRÍTICO** es exagerado. El revisor lo encaja en mi definición de CRÍTICO ("pérdida o borrado de datos"), que es demasiado amplia. La próxima línea que cambiaría es esa definición: *"CRÍTICO = datos expuestos o borrados **por un tercero o por un fallo**, no por una acción del propio usuario"*.

**Los archivos con problemas no se vieron afectados:** encontró los 3 problemas en las dos corridas. El cambio hizo que el revisor se callara más en los archivos sanos sin perder lo que ya encontraba.

## 4. Cómo lo medí (y sus límites)

- **Cada archivo se revisó en una sesión nueva,** con el pedido "revisá `<archivo>`" y nada más, sin pistas de lo que esperaba encontrar.
- **Herramienta:** empecé en Cursor. Ahí encontró los 3 problemas, igual que acá, pero la cuenta gratis llegó al límite de uso antes de los archivos sanos. Para que las dos corridas fueran comparables, **hice las 10 revisiones completas con Claude**, usando exactamente el mismo archivo del revisor. Las salidas parciales de Cursor quedan en `docs/tps/evidencia/clase19/cursor-corrida1-incompleta/`.
- **Una sola corrida por archivo:** con 5 archivos, un solo caso que cambie mueve el número 20%. Para confirmar que el 4/5 no fue suerte, habría que repetir cada corrida 2 o 3 veces.

Las 10 salidas completas, las expectativas y las dos versiones del revisor están en `docs/tps/evidencia/clase19/`.

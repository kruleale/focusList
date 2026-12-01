Revisión del `POST /api/tasks` lista. No hay hallazgos críticos ni altos.

**[MEDIO]** `description` y `subject` sin tope de longitud — `focuslist-server-src/services/taskService.ts`  
Un body con strings enormes (válidos tipados; el título sí tiene límite de 120) pasa la validación, se guarda en SQLite y se reexpone en cada `GET`. Repetido, hincha la DB y las respuestas de listado.

El flujo está bien armado: ruta → controller → service, validación de `title`/`dueDate`/`priority`, `id`/`status`/`favorite`/`createdAt` en servidor, inserts parametrizados y `ValidationError` → 400. Fuera de alcance por SPEC: auth / ownership.

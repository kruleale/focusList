**Sin hallazgos críticos/altos** en `taskService.ts`: la validación de título/fecha/prioridad es sólida y el cliente no puede fijar `id`, `status` ni `favorite`.

### Hallazgo

**[MEDIO] `description` y `subject` sin límite de longitud** (`taskService.ts:32-33`)

Solo `title` tiene tope (`MAX_TITLE_LENGTH = 120`). Un `POST` con `description`/`subject` grandes (hasta el límite de `express.json`) pasa, se guarda en SQLite y `listTasks()` lo devuelve entero. Riesgo: DB más grande y respuestas pesadas sin paginación.

### Recomendaciones

1. Poner máximos a `subject` y `description` en `validateCreateTask` (mismo patrón que `title`).
2. Opcional: bajar el `limit` de `express.json` alineado a esos topos.

Fuera de alcance según SPEC: sin auth ni control multiusuario.

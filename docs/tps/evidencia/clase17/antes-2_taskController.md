**Veredicto:** apto para uso local; no listo para exponer en red sin límites de tamaño, rate limit y (según amenaza) auth o bind a localhost.

No hay hallazgos críticos de inyección SQL ni mass assignment: el insert usa prepared statements y el service fija `id` / `status` / `favorite` / `createdAt`.

### Hallazgos

1. **Alto — Escritura abierta** (`routes/taskRoutes.ts`, `server.ts`, `app.ts`)  
   Cualquiera que alcance el puerto puede crear tareas sin auth ni rate limit. Riesgo: spam → disco/DB llenos y `GET` degradado.

2. **Medio — `subject` / `description` sin tope** (`taskService.ts`)  
   Solo `title` tiene límite; el body puede llegar hasta ~100 KB y persistirse entero.

3. **Medio — Sin `try/catch` en el controller** (`taskController.ts:10-12`)  
   Hoy Express atrapa `ValidationError` síncrono; si `create` pasa a async o el repo falla raro, el manejo queda frágil. Mejor `try/catch` + `next(err)`.

4. **Medio — Sin cuota + listado completo**  
   Cada create suma filas; `findAll` hace `SELECT *` sin paginación.

5. **Bajo — Validación de forma del body**  
   Un array u otro no-objeto plano termina en 400 por campos, no por forma. Conviene rechazar temprano.

### Lo que está bien
Mass assignment bloqueado, SQL parametrizado, allowlist de prioridad, fechas validadas, `ValidationError` → 400, JSON malformado → 400.

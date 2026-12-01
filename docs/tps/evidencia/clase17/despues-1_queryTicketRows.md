**Veredicto:** el listado de GET `/tickets` puede filtrar datos de todos y se cae fácil bajo carga o con tablas grandes. No hay inyección SQL en este archivo.

### Crítico
- **Sin filtro por usuario** (`tickets/queryTicketRows.ts:28`) — `SELECT * FROM Tickets` sin `WHERE`/tenant. Quien pegue al endpoint ve todas las filas y columnas.

### Alto
- **`sqlcmd` sin timeout** (líneas 20–31) — si la DB/red se cuelga, el proceso Node también; bajo concurrencia agota workers.
- **Tabla entera por request** — sin paginación; cada GET spawnea `sqlcmd` y materializa todo el JSON (hasta 10 MB).

### Medio
- **Truncado / `maxBuffer`** — `-y 8000` + `FOR JSON PATH` puede cortar columnas; al crecer, `JSON.parse` falla o `execFile` revienta.
- **Errores crudos** — fallos de `sqlcmd`/parseo salen sin normalizar (no hay call site en el repo para ver si el controller los limpia).

### OK
Query literal + `execFile` (sin shell) → no hay inyección SQL/shell. `DB_SERVER` / `DB_DATABASE` no vienen de query params.

### Recomendaciones
1. Scope por usuario desde sesión/auth, no desde query param libre.
2. Columnas explícitas (no `SELECT *`).
3. `timeout` en `execFile` + errores de app controlados.
4. Paginación / límite; idealmente cliente MSSQL en-proceso en lugar de un `sqlcmd` por request.
5. Revisar `-y` / buffer para `FOR JSON` y validar stdout sin filtrar detalles de conexión.

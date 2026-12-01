La revisión de `tickets/queryTicketRows.ts` apunta a **exposición de datos y falta de límites**, no a inyección SQL.

### Crítico
- **`SELECT * FROM Tickets` sin filtro ni proyección** — cada `GET /tickets` puede devolver toda la tabla tipada como `unknown[]`. Hay que proyectar columnas, filtrar por el usuario autorizado y paginar.

### Alto
- **Sin timeout en `sqlcmd`** — si la DB cuelga, el request queda bloqueado.
- **Tabla completa en memoria** (`maxBuffer` 10 MB, un proceso por request) — no escala; conviene paginar y preferir un driver SQL en proceso.

### Medio
- **Errores sin contención** y `DB_DATABASE` opcional — riesgo de 500 con detalle de infra y de conectar a la DB por defecto.
- **`-E` (identidad del proceso)** — sin evidencia de cuenta de solo lectura acotada a `Tickets`.

### OK
No hay inyección SQL clásica: la query es fija y `execFile` usa args en array.

No hay callers de `GET /tickets` en este repo; el hallazgo principal sigue siendo el dump total de filas. Si querés, puedo proponer el plan de fixes concretos sobre ese archivo.

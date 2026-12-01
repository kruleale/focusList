**Riesgo bajo en seguridad, medio en robustez.** El punto débil es hidratar `localStorage` con `as Task[]` sin validar forma.

### Hallazgos
1. **Alta** — `loadTasks` (L6–12): `JSON.parse` + cast sin comprobar array/campos. Un valor parseable pero inválido (`null`, `{}`, ítems sin `title`) puede romper `tasks.map` / `toLowerCase` y el fallo sobrevive al refresh.
2. **Media** — Escritura (L19–26): si `setItem` falla, el estado en memoria queda adelantado al disco; al recargar se pierden cambios.
3. **Media** — Sin sync entre pestañas: la última escritura gana y puede pisar datos.
4. **Baja** — `addTask` confía en `NewTask`; hoy el form valida, pero el hook no.

### Bien
`try/catch` en read/write, fallback a `[]` con JSON inválido, `storageError` expuesto, IDs con `crypto.randomUUID()`, updates inmutables.

### Prioridad
1. Validar/normalizar al cargar (`Array.isArray` + shape mínima).
2. Rollback o bloquear mutaciones si falla el persist.
3. Opcional: evento `storage` o documentar “una sola pestaña”.

**Está OK para el alcance actual.** No hay SQL injection ni hallazgos críticos/altos; los puntos reales son de robustez bajo volumen.

### Hallazgos

| Severidad | Hallazgo |
|-----------|----------|
| **Medio** | `findAll` carga toda la tabla en memoria (`DatabaseSync`), sin `LIMIT`/paginación — puede bloquear el event loop con muchas filas. |
| **Medio** | `description` y `subject` sin tope de longitud en el service (solo `title` tiene 120). El repo inserta lo que recibe. |

### Lo que está bien
- Statements preparados → sin SQL injection
- Validación y defaults en el service; el repo solo persiste
- CHECK en schema + casts de `Priority`/`Status` acotados por la DB
- Errores SQLite van al handler → 500 sin filtrar detalle interno

### Recomendaciones
1. Proyectar columnas explícitas en `findAll` y, si crece el volumen, paginar.
2. Limitar longitud de `description`/`subject` en `validateCreateTask`.
3. (Opcional) Validar `priority`/`status` al mapear en `toTask` por si alguien toca el `.db` a mano.

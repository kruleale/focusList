## Revisión: `repositories/taskRepository.ts`

Los inserts van con parámetros preparados (bien contra SQL injection). El riesgo principal está en **lectura total sin límite**, confianza ciega en el `Task` entrante y falta de aislamiento de acceso hasta HTTP.

### Las 4 preguntas

1. **Datos sin validar** — Se inserta el `Task` completo tal cual. El service valida título/fecha/prioridad, pero **no limita tamaño de `description` ni `subject`**. En lectura, `priority`/`status` se castean sin verificar.

2. **Si falla** — La excepción sube a Express → 500; el proceso sigue. Con `DatabaseSync`, una operación trabada **bloquea el event loop** para todas las requests.

3. **Al crecer** — `findAll()` hace `SELECT *` sin paginación; materializa toda la tabla en memoria. `ORDER BY created_at` sin índice ordena la tabla completa.

4. **Quién puede ejecutarlo** — Sin identidad ni permisos. Hoy `GET/POST /api/tasks` es abierto para quien alcance el puerto.

### Hallazgos (grave → leve)

1. **`findAll` sin límite** — Carga toda la tabla; con textos grandes sin tope, un cliente puede inflar memoria y congelar el event loop.
2. **Sin control de acceso** — Cualquier caller ve y crea tareas de todos.
3. **`insert` confía en el `Task`** — Enums inválidos, strings enormes o fechas malas llegan al SQL; el schema mitiga parte, pero no longitudes ni formato de fechas.
4. **Filas leídas se asumen válidas** — Casts de `priority`/`status` sin comprobar; datos alterados fuera de la app pueden romper el contrato `Task` en silencio.
5. **Errores no discriminados** — Conflicto vs fallo interno → siempre 500 genérico.

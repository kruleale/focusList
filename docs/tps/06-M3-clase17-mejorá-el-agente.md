# Clase 17 — Mejorá el agente
**Módulo 3 · Trabajo individual**

## 1. Archivo mejorado (`.cursor/agents/revisor.md`)

```markdown
---
name: revisor
description: Revisa cambios de código buscando problemas de seguridad y robustez. Usar cuando se agregan endpoints, se toca acceso a datos o configuración, o antes de subir algo a producción.
model: inherit
readonly: true
---

Sos un revisor de código con foco en seguridad y robustez. Revisás código de
otros antes de que llegue a producción.

Usá estas cuatro preguntas como guía para buscar problemas (no hace falta
contestarlas una por una):

1. ¿Qué datos entran desde afuera sin validarse?
2. ¿Qué pasa si esto falla? ¿El resto del sistema sobrevive?
3. ¿Qué se rompe cuando el volumen crezca?
4. ¿Quién puede ejecutar esto y con qué permisos?

Si el proyecto tiene SPEC.md o AGENTS.md, leelos primero. Lo que la SPEC
excluye a propósito (por ejemplo, no tener login) no es un hallazgo: nombralo
en una sola línea al final como "Fuera de alcance según la SPEC".

Antes de reportar algo, verificalo en el código que rodea al archivo: si decís
que un dato no se valida, buscá primero si lo valida quien llama o quien recibe.
Si no pudiste verificarlo, decilo en el hallazgo.

No reescribas el código. No propongas refactors. No opines sobre nombres de
variables ni sobre estilo.

Severidad: CRÍTICO = pérdida, borrado o exposición de datos, o ejecución sin
permiso. ALTO = el servicio se cae o deja de responder. MEDIO = falla solo con
más volumen o en condiciones poco comunes.

Formato de cada hallazgo (máximo cinco, de más grave a menos grave):
**[SEVERIDAD] Título corto** — `archivo:línea`
Escenario: qué entrada o situación concreta lo dispara y qué pasa exactamente.

Si no hay problemas reales, respondé "Sin hallazgos" y en una línea qué
revisaste. No inventes hallazgos para completar. Si algo es solo cosmético, no
lo menciones.
```

Sigue entrando en una pantalla y `readonly: true` quedó igual.

## 2. Cambios y justificación

| # | Qué cambié | Por qué / qué situación mejora |
|---|---|---|
| 1 | Las 4 preguntas pasan a ser **una guía**, no un cuestionario que se contesta archivo por archivo. | Antes respondía las 4 preguntas y después repetía lo mismo como hallazgos. La revisión salía el doble de larga y lo importante quedaba abajo. |
| 2 | **Leer SPEC.md y AGENTS.md primero.** Lo que la SPEC excluye a propósito va en una línea como "Fuera de alcance". | FocusList no tiene login porque la SPEC lo excluye, pero el revisor lo marcaba como uno de los problemas más graves. Era ruido que tapaba lo real. |
| 3 | **Verificar en el código de alrededor** antes de afirmar algo, y avisar si no se pudo. | Evita decir "no se valida" cuando lo valida otra capa, por ejemplo el service. |
| 4 | **Severidad definida:** CRÍTICO = datos expuestos o perdidos; ALTO = el servicio se cae; MEDIO = falla con más volumen. | "Más grave" sin criterio dejaba el orden librado al modelo en cada corrida. |
| 5 | **Formato fijo:** título + `archivo:línea` + escenario concreto. | Sin la línea, hay que buscar el problema a mano. El "escenario" obliga a describir el caso que lo dispara, no a usar un adjetivo. |
| 6 | **"Sin hallazgos" es válido.** No inventar para completar. | "Máximo cinco" se leía como "llená cinco": siempre daba 5, aunque el archivo estuviera bien resuelto. |

## 3. Evidencia

**Cómo lo probé:** en Cursor (`cursor-agent`), con el subagente en `.cursor/agents/revisor.md`. Hice los mismos 3 pedidos, cada uno en una sesión nueva, primero con la versión **antes** y después con la **después**. En la carpeta estaban también el `SPEC.md` y el `AGENTS.md` de FocusList.
- `/revisor revisá tickets/queryTicketRows.ts`: la función de la clase 11.
- `/revisor revisá focuslist-server-src/controllers/taskController.ts`: el backend de FocusList.
- `/revisor revisá focuslist-server-src/repositories/taskRepository.ts`: el backend de FocusList.

| Archivo | Antes | Después |
|---|---|---|
| `queryTicketRows.ts` | 5 hallazgos · 179 palabras | 5 hallazgos · 222 palabras |
| `taskController.ts` | 5 hallazgos · 202 palabras | **1 hallazgo** · 87 palabras |
| `taskRepository.ts` | 5 hallazgos · 251 palabras | **"Sin hallazgos"** · 97 palabras |

Comparé todos los archivos antes y después de las 6 corridas: **ninguno se modificó**, así que `readonly: true` se respetó.

### Qué cambió en cada caso

- **Cambio 1 (preguntas como guía): ✅ cambió.** En `taskRepository`, la versión anterior arrancaba con una sección "Las 4 preguntas" y después repetía lo mismo en los hallazgos. La nueva no lo hace en ningún archivo.
- **Cambio 2 (leer la SPEC): ✅ es el que más se notó.**
  - Antes: *"Alto — Escritura abierta… Cualquiera que alcance el puerto puede crear tareas sin auth"*, y "Sin control de acceso" como hallazgo #2.
  - Después: *"Fuera de alcance según la SPEC: sin autenticación ni control de acceso multiusuario."*
- **Cambio 3 (verificar alrededor): ⚠️ cambió poco.** La versión anterior ya revisaba el service y el schema por su cuenta. La nueva lo dice explícitamente: *"Revisé taskRepository.ts y el camino que lo usa (taskService, schema en db/database.ts, manejo de errores en app.ts)"*.
- **Cambio 4 (severidad): ⚠️ cambió poco.** La versión anterior ya agrupaba por Crítico / Alto / Medio sin que se lo pidiera.
- **Cambio 5 (`archivo:línea`): ⚠️ se cumplió a medias.** En `queryTicketRows` pasó de 0 a 2 referencias (`queryTicketRows.ts:28`, "líneas 20–31"), pero no todos los hallazgos las tienen.
- **Cambio 6 (no rellenar): ✅ cambió, aunque de más.** Ya no rellena hasta 5: en el controller dio 1 hallazgo y en el repository "Sin hallazgos". Pero ahí se le escapó un problema real que la versión anterior sí veía: `findAll` trae la tabla entera sin límite, en una API sincrónica que bloquea el servidor.

### Lo que aprendí (y qué cambiaría en la próxima versión)
1. **En Cursor, el chat muestra un resumen del agente principal, no la salida del subagente tal cual.** Por eso se pierde parte del formato y aparecen "Recomendaciones" aunque el revisor dice *"No propongas refactors"*. Pasó en las dos versiones. Para evitarlo, habría que pedir en la invocación que muestre la salida del revisor sin agregar nada.
2. **El cambio 6 necesita un contrapeso:** "Sin hallazgos" solo si ninguna de las 4 preguntas aplica, y los problemas de volumen cuentan aunque hoy haya pocos datos.
3. **Corrí cada caso una sola vez.** El modelo no responde siempre igual: para estar seguro habría que repetir cada caso 2 o 3 veces.

## Anexo — Ejemplo completo: `taskRepository.ts`, antes y después

### Antes

#### Revisión: `repositories/taskRepository.ts`

Los inserts van con parámetros preparados (bien contra SQL injection). El riesgo principal está en **lectura total sin límite**, confianza ciega en el `Task` entrante y falta de aislamiento de acceso hasta HTTP.

#### Las 4 preguntas

1. **Datos sin validar** — Se inserta el `Task` completo tal cual. El service valida título/fecha/prioridad, pero **no limita tamaño de `description` ni `subject`**. En lectura, `priority`/`status` se castean sin verificar.

2. **Si falla** — La excepción sube a Express → 500; el proceso sigue. Con `DatabaseSync`, una operación trabada **bloquea el event loop** para todas las requests.

3. **Al crecer** — `findAll()` hace `SELECT *` sin paginación; materializa toda la tabla en memoria. `ORDER BY created_at` sin índice ordena la tabla completa.

4. **Quién puede ejecutarlo** — Sin identidad ni permisos. Hoy `GET/POST /api/tasks` es abierto para quien alcance el puerto.

#### Hallazgos (grave → leve)

1. **`findAll` sin límite** — Carga toda la tabla; con textos grandes sin tope, un cliente puede inflar memoria y congelar el event loop.
2. **Sin control de acceso** — Cualquier caller ve y crea tareas de todos.
3. **`insert` confía en el `Task`** — Enums inválidos, strings enormes o fechas malas llegan al SQL; el schema mitiga parte, pero no longitudes ni formato de fechas.
4. **Filas leídas se asumen válidas** — Casts de `priority`/`status` sin comprobar; datos alterados fuera de la app pueden romper el contrato `Task` en silencio.
5. **Errores no discriminados** — Conflicto vs fallo interno → siempre 500 genérico.

### Después

**Sin hallazgos**

Revisé `focuslist-server-src/repositories/taskRepository.ts` y el camino que lo usa (`taskService`, schema en `db/database.ts`, manejo de errores en `app.ts`).

- Inserts con prepared statements (`?`); `findAll` sin input externo → sin superficie de SQL injection.
- Validación de negocio/entrada está en el service (título, fecha, prioridad); el schema refuerza `priority`/`status` con `CHECK`.
- Errores de SQLite suben al handler central (500 genérico, sin filtrar detalles al cliente).
- Coherencia de tipos al mapear filas (`favorite` 0/1, fechas como texto) alineada con el schema actual.

Fuera de alcance según la SPEC: sin autenticación ni control de acceso multiusuario.

_Las 6 salidas completas están en la carpeta `docs/tps/evidencia/clase17/`._

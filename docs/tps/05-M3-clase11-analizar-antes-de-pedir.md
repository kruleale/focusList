# Ejercicio — Analizar antes de pedir
**Módulo 3 · Clase 11 · Trabajo individual**

Función analizada: `queryTicketRows()`. Se ejecuta en cada `GET /tickets` y trae los tickets de SQL Server lanzando el programa `sqlcmd`.

---

## 1. Tres problemas (del más grave al menos grave)

### Problema 1 — Cuando haya que crear y editar tickets, este camino lleva directo a una inyección SQL
**La decisión que nadie tomó:** la función no se conecta a la base con un driver. **Arma un comando de texto y se lo pasa a un programa externo** (`sqlcmd -Q "..."`). Hoy no pasa nada porque la consulta es fija y no recibe nada del usuario.

**Escenario concreto:** el próximo paso del proyecto es crear y editar tickets desde el formulario. Lo natural va a ser copiar esta función y cambiar el texto de `-Q` por algo como:
```
"INSERT INTO Tickets (Title) VALUES ('" + titulo + "')"
```
`sqlcmd -Q` **no tiene parámetros**: la única forma de meter el dato del usuario es pegarlo dentro del texto. Si alguien escribe en el título:
```
x'); DELETE FROM Tickets; --
```
se borra la tabla entera. Y con `-E` (autenticación de Windows), el comando corre con **los permisos del usuario del sistema** que ejecuta el backend, que suelen ser más de los que hacen falta.

**Por qué es el más grave:** no es un "podría pasar algún día". El proyecto ya anunció que lo siguiente es escribir datos del formulario en la base, y esta función es el molde que se va a copiar. El daño posible es **perder o exponer todos los datos**.

> Este mismo camino tiene además dos costos que aparecen con más uso:
> - **Un proceso nuevo y una conexión nueva por cada request.** Con una persona no se nota; con 50 usuarios abriendo la lista al mismo tiempo, son 50 procesos `sqlcmd` y 50 logins contra SQL Server en paralelo, sin reutilizar conexiones (no hay *pool*).
> - **Depende de que `sqlcmd` esté instalado en el servidor y de que corra con un usuario de Windows con acceso a la base.** Si mañana se despliega en un contenedor Linux o en la nube, `GET /tickets` falla con `ENOENT` o con un error de login, aunque el código "no haya cambiado".

---

### Problema 2 — Cuando los tickets crezcan, `GET /tickets` empieza a dar error 500
**La decisión que nadie tomó:** se confía en que **todo** el JSON llega en una sola línea de texto por la salida de `sqlcmd`, y que `JSON.parse` lo puede leer entero.

**Escenario concreto:** SQL Server devuelve el resultado de `FOR JSON` **partido en varias filas de unos 2.000 caracteres cada una**. `sqlcmd` imprime cada fila en una línea distinta, así que el JSON llega cortado con saltos de línea en el medio (a veces en el medio de un texto o de un número). Con **5 tickets de títulos cortos**, todo entra en una sola fila y funciona. Con unos **20 o 30 tickets**, o con **un solo ticket con una descripción larga**, el JSON pasa los ~2.000 caracteres, `JSON.parse` tira `SyntaxError` y **la lista de tickets deja de cargar para todos los usuarios**. Nadie tocó el código: solo se cargaron datos.

Hay además dos techos más, fijados "a mano" sin que nadie los eligiera:
- `-y 8000`: cualquier columna de texto de más de 8.000 caracteres se **recorta en silencio**.
- `maxBuffer` de 10 MB: si la tabla supera ese tamaño, el proceso se corta y la request falla. Y como no hay paginación, **cada request trae la tabla entera**: con 10.000 tickets, se traen los 10.000 cada vez que alguien abre la lista.

---

### Problema 3 — `SELECT *` + `unknown[]`: el contrato con el frontend no lo controla nadie
**La decisión que nadie tomó:** **qué datos** se mandan al frontend y **con qué forma** los define la tabla, no el código.

**Escenarios concretos:**
- **Columnas nuevas que se filtran al cliente.** Cuando se agregue a la tabla una columna interna (por ejemplo `InternalNotes` o el email de quien lo creó), `SELECT *` la empieza a mandar automáticamente a cualquiera que llame a `GET /tickets`, sin que nadie lo haya decidido.
- **Campos que desaparecen.** `FOR JSON PATH` **omite las columnas que valen `NULL`**. Un ticket sin persona asignada llega **sin** la propiedad `AssignedTo`, y no con `AssignedTo: null`. Si el frontend hace `ticket.AssignedTo.trim()`, la pantalla se rompe solo para ese ticket, y es muy difícil de reproducir.
- **Renombres que nadie detecta.** Si un DBA renombra `Title` a `Subject`, TypeScript no avisa nada (el tipo es `unknown[]`). El error aparece recién en la pantalla del usuario, como un título vacío.

---

## 2. El prompt

```
Contexto:
Backend en Node + TypeScript que lee tickets de SQL Server. La función
queryTicketRows() (archivo adjunto) se ejecuta en cada GET /tickets. Hoy
funciona, pero lanza el programa sqlcmd por cada request y parsea su
salida de texto. Hay 5 tickets y un usuario, pero el próximo paso es crear
y editar tickets desde un formulario, así que esta función va a ser el
molde para las consultas de escritura.

Decisiones que ya tomé (no las cambies ni propongas alternativas):
1. Reemplazar sqlcmd por el paquete `mssql` (driver nativo de Node). No
   usar execFile/child_process para hablar con la base.
2. Crear UN pool de conexiones al iniciar el módulo y reutilizarlo en
   cada llamada. No abrir una conexión por request.
3. Mantener la autenticación de Windows (hoy usa -E). Si con `mssql` no
   se puede sin cambiar a usuario/contraseña, NO lo cambies: frená y
   avisame.
4. Reemplazar SELECT * por una lista explícita de columnas. Para saber
   cuáles, preguntame: no las inventes ni las deduzcas.
5. Leer el resultado como filas (recordset) y NO con FOR JSON. No volver
   a parsear texto con JSON.parse.
6. Definir una interfaz `Ticket` con esas columnas y que la función
   devuelva Promise<Ticket[]> en vez de Promise<unknown[]>. Las columnas
   que pueden ser NULL tienen que llegar como `null`, no faltar.

Qué NO tocar:
- El nombre de la función (queryTicketRows) ni el hecho de que no
  recibe parámetros.
- Las variables de entorno existentes (DB_SERVER, DB_DATABASE) ni el
  mensaje de error cuando falta DB_SERVER.
- Rutas, controllers, el frontend y cualquier otro archivo que no sea
  este (salvo package.json para agregar `mssql`).
- No implementes crear/editar tickets ni paginación: quedan fuera de
  esta tarea.

Cómo quiero que trabajes:
1. Antes de escribir código, mostrame un plan corto: archivos que vas a
   modificar, dependencias que vas a agregar y qué pregunta tenés sobre
   las columnas o la autenticación.
2. Esperá mi aprobación.
3. Después implementá solo eso y explicame cómo verificar que GET
   /tickets devuelve lo mismo que antes para los 5 tickets actuales, y
   que ya no se rompe con un ticket con un texto de más de 10.000
   caracteres ni con una columna en NULL.
```

---

## 3. Justificación del prompt

### Qué contexto le puse y por qué
- **Que la función funciona y que hoy hay 5 tickets.** Así la IA no "arregla" un bug que no existe ni cambia comportamiento que hoy está bien. El problema es lo que **va** a pasar.
- **Que lo próximo es crear y editar desde un formulario.** Es lo que vuelve grave el problema 1. Sin ese dato, la IA podría ver la consulta fija y decidir que no hay riesgo de inyección.
- **Que se ejecuta en cada `GET /tickets`.** Justifica el pool de conexiones: sin ese dato, abrir una conexión por llamada parece razonable.

### Qué decidí yo en vez de dejárselo a la IA
- **El camino técnico** (`mssql` + pool + recordset + interfaz tipada). Si solo le digo "mejoralo", puede elegir agregar `-v` variables a `sqlcmd`, hacer un split manual del texto, cambiar a un ORM entero (Prisma, TypeORM), o mil cosas más. Elegí **un driver con consultas parametrizadas**, porque resuelve de raíz los tres problemas: no hay texto que parsear (problema 2), los parámetros evitan la inyección cuando escribamos (problema 1) y se tipan los resultados (problema 3).
- **Las columnas.** Qué datos se exponen al frontend es una decisión **de negocio y de seguridad**, no técnica. Por eso le pido que **pregunte** en lugar de que adivine; si no, va a poner todas las columnas y volvemos al `SELECT *`.
- **La autenticación.** Cambiar de autenticación de Windows a usuario y contraseña afecta a cómo se configura y despliega todo el sistema. No quiero que lo cambie "porque era más fácil" sin avisar: si no puede, que frene.
- **No hacer paginación ni crear/editar todavía.** Son necesarios, pero son otras tareas. Si los mezclo, el cambio se vuelve grande y difícil de revisar.

### Qué límites le puse
- **Un solo archivo** (más `package.json`) y una lista explícita de **qué no tocar**: nombre de la función, variables de entorno, mensaje de error, rutas, controllers y frontend. El resto del sistema llama a esta función: si cambia su firma, se rompe todo lo demás.
- **Plan primero, código después de mi aprobación.** Así veo qué archivos y dependencias piensa tocar antes de que lo haga, y puedo frenarlo si se sale del alcance.
- **Cómo verificar.** Le pido pruebas con los casos que hoy romperían el código (texto largo y columna en `NULL`), para comprobar que el cambio resuelve los problemas y no solo que "compila".

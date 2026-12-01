**[CRÍTICO] Un JSON corrupto en localStorage se pisa con `[]` y las tareas se pierden** — `src/hooks/useTasks.ts:9-11` y `:19-21`
Escenario: si el valor de `focuslist.tasks` no se puede parsear (por ejemplo, una escritura que quedó a medias, una edición manual o una extensión que lo tocó), `JSON.parse` lanza un error y `loadTasks` devuelve `[]` sin avisar. En el primer render, el `useEffect` guarda `"[]"` sobre la clave original. El contenido anterior, que todavía se podía recuperar a mano, se borra para siempre y el usuario no recibe ningún aviso: ve la lista vacía y nada más.

**[CRÍTICO] Con dos pestañas abiertas, una borra lo que guardó la otra** — `src/hooks/useTasks.ts:16-26`
Escenario: el estudiante tiene FocusList abierto en dos pestañas. En la pestaña A agrega "Entregar TP2". Después, en la pestaña B (que cargó antes y no se enteró del cambio) marca una tarea como favorita. B guarda su array completo, que no incluye la tarea nueva, y "Entregar TP2" desaparece de localStorage. El hook lee el almacenamiento una sola vez al montar y no escucha el evento `storage`, así que siempre gana la última pestaña que escribe.

**[ALTO] Si el dato guardado tiene otra forma, la app queda en blanco en cada carga** — `src/hooks/useTasks.ts:9`
Escenario: el `as Task[]` no comprueba nada. Hay dos casos:
- Si la clave contiene `null`, `{}` o un número, `tasks` deja de ser un array. Entonces `tasks.map` falla en `App.tsx:16` y la pantalla queda en blanco.
- Si es un array con elementos incompletos (por ejemplo, tareas de una versión anterior sin `description` o sin `title`), la app se cae en cuanto el usuario escribe algo en el buscador, porque `getVisibleTasks.ts:15` llama a `.toLowerCase()` sobre `undefined`.

Además, el `useEffect` vuelve a escribir el mismo valor inválido. El error se repite en cada recarga y no se arregla sin abrir las DevTools.

**[ALTO] `crypto.randomUUID` no existe fuera de un contexto seguro y no se pueden crear tareas** — `src/hooks/useTasks.ts:31`
Escenario: la app se abre desde el celular con `npm run dev -- --host` en `http://192.168.x.x:5173`, que es justo el caso de uso que pide la SPEC. Esa dirección no es HTTPS ni localhost, así que `crypto.randomUUID` es `undefined`. Al tocar "Agregar tarea", `addTask` lanza un `TypeError` y la tarea no se crea, sin ningún mensaje para el usuario. Lo mismo pasa en navegadores sin esa API, como Safari anterior a 15.4.

Fuera de alcance según la SPEC: no hay login ni separación de datos por usuario, y la persistencia es solo local en el navegador.

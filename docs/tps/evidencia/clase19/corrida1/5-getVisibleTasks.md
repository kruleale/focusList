**[ALTO] Si una tarea guardada viene incompleta, la búsqueda rompe toda la app** — `src/utils/getVisibleTasks.ts:15`
Escenario: `getVisibleTasks` da por hecho que cada tarea tiene `title` y `description` como texto. Nadie lo revisa antes:
- `loadTasks` (`src/hooks/useTasks.ts:9`) toma lo que hay guardado en el navegador (localStorage) y lo usa tal cual, sin revisar los campos.
- No hay ningún componente que ataje errores de pantalla (error boundary): ni en `src/main.tsx` ni en `App.tsx`.

Si una tarea guardada no trae `description` (por ejemplo, la guardó una versión anterior de la app o alguien editó los datos a mano), alcanza con escribir cualquier letra en el buscador. `task.description.toLowerCase()` lanza `TypeError` y React desmonta toda la app: la pantalla queda en blanco. Lo mismo pasa con `title` cuando el título no coincide con la búsqueda y se pasa a revisar la descripción. La pantalla vuelve si se borra la búsqueda y se recarga la página, pero cada búsqueda nueva la vuelve a romper.

**[ALTO] Si lo guardado no es una lista de tareas, la app queda rota para siempre** — `src/utils/getVisibleTasks.ts:35`
Escenario: si lo guardado en `focuslist.tasks` es JSON válido pero no es una lista (por ejemplo `{}` o `"x"`), `loadTasks` lo devuelve igual. El `try/catch` solo atrapa JSON mal formado. En el primer render, `tasks.filter` lanza "is not a function" y la app nunca llega a dibujarse. Como el render falla, el `useEffect` que guardaría los datos tampoco corre, así que el valor roto sigue guardado. La app queda en blanco en cada recarga hasta que alguien borre los datos del sitio a mano. (La función a revisar recibe el dato, pero el que no lo valida es `useTasks.ts:9`.)

Fuera de alcance según la SPEC: no hay login ni permisos por usuario. La app es de uso personal y guarda los datos en el propio navegador.

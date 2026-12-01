Sin hallazgos

Revisé `src/utils/getVisibleTasks.ts`, que filtra por materia, estado y prioridad, busca texto y ordena por favorito y fecha. Seguí el flujo de datos: el llamado en `src/App.tsx`, el tipo `Task` en `src/types/task.ts`, la carga desde localStorage en `src/hooks/useTasks.ts` y `src/components/TaskForm.tsx`.

- **Datos de afuera:** la búsqueda se recorta y se pasa a minúsculas. Las fechas inválidas o vacías se mandan al final, sin romper el orden.
- **Si falla:** no hay ningún camino de este archivo que tire una excepción con datos que respeten el tipo. Si en localStorage hay tareas mal formadas (por ejemplo, sin `description`), esto se rompe. Pero la falta de validación está en `useTasks.ts` (`loadTasks`) y no en este archivo, así que no cuenta como hallazgo de esta revisión.
- **Volumen:** cada render filtra y ordena una copia, sin modificar el arreglo original. Para la cantidad de tareas de un estudiante no hay riesgo.
- **Permisos:** es una función pura que corre en el navegador del propio usuario.

Fuera de alcance según la SPEC: no hay login ni varios usuarios, y los datos se guardan solo en el navegador.

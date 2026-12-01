# FocusList

## Problema

**¿Qué problema resuelve?**
Los estudiantes suelen cursar varias materias al mismo tiempo, cada una con sus propias fechas de entrega, exámenes y trabajos prácticos. Es común perder de vista una entrega porque quedó anotada en un cuaderno, un chat de WhatsApp o simplemente en la memoria. FocusList centraliza todas las tareas académicas en un solo lugar y ayuda a priorizarlas según su urgencia.

**¿Quién la utilizaría?**
Estudiantes de nivel secundario, terciario o universitario que cursan varias materias en simultáneo y necesitan organizar entregas, trabajos prácticos y fechas de examen.

**¿Por qué sería útil?**
Porque reduce el riesgo de olvidar una entrega, disminuye el estrés de "no saber qué tengo pendiente" y permite priorizar el estudio según lo que realmente vence primero, en lugar de depender de la memoria o de anotaciones dispersas.

## Funcionalidades

1. Crear una tarea, asociándola a una materia.
2. Editar una tarea existente (título, fecha, materia, prioridad).
3. Eliminar una tarea.
4. Marcar una tarea como completada / pendiente.
5. Filtrar tareas por materia, estado (pendiente/completada) o prioridad.
6. Buscar una tarea por texto (título o descripción).
7. Ordenar tareas automáticamente por fecha de entrega más próxima.
8. Marcar una tarea como favorita/urgente para destacarla visualmente.

## Datos

Cada tarea (registro) tendrá los siguientes campos:

| Campo | Descripción |
|---|---|
| Título | Nombre corto de la tarea (ej. "Entregar TP2") |
| Descripción | Detalle opcional de la tarea |
| Materia / Categoría | Materia a la que pertenece (ej. "Matemática") |
| Fecha de entrega | Fecha límite de la tarea |
| Prioridad | Alta / Media / Baja |
| Estado | Pendiente / En progreso / Completada |
| Favorito | Booleano (destacar la tarea) |
| Fecha de creación | Se genera automáticamente al crear la tarea |

## SPEC

**Objetivo.** Construir una aplicación web simple que permita a un estudiante centralizar, organizar y priorizar las tareas académicas de todas sus materias, evitando olvidos de entregas y facilitando la planificación semanal de estudio.

**Usuario.** Estudiante individual (uso personal, sin funciones colaborativas ni multiusuario en esta primera versión).

**Funcionalidades.**
- Crear, editar, eliminar y completar tareas.
- Asociar cada tarea a una materia/categoría.
- Filtrar por materia, estado y prioridad.
- Buscar tareas por texto.
- Ordenar automáticamente por fecha de entrega.
- Marcar tareas como favoritas/urgentes.

**Restricciones.**
- No requiere backend ni base de datos en la nube en esta primera versión: los datos se guardan localmente en el navegador (localStorage).
- No incluye sistema de usuarios, login ni autenticación.
- No incluye notificaciones push ni recordatorios por email (queda para una versión futura).
- La interfaz debe ser simple, clara y usable desde el celular (diseño responsive).

**Tecnología elegida.** React + Vite + TypeScript para el frontend, con Tailwind CSS para los estilos y localStorage como mecanismo de persistencia.

## Prompt profesional

```
Quiero que desarrolles una aplicación web llamada FocusList para que
estudiantes gestionen sus tareas académicas (trabajos prácticos, entregas
y exámenes) organizadas por materia.

Tecnología:
- React + Vite + TypeScript
- Tailwind CSS para los estilos
- Persistencia local con localStorage (sin backend ni base de datos externa)

Funcionalidades que debe tener:
1. Crear una tarea con: título, descripción, materia, fecha de entrega y
   prioridad (alta/media/baja).
2. Editar y eliminar una tarea existente.
3. Marcar una tarea como completada o pendiente.
4. Filtrar tareas por materia, estado y prioridad.
5. Buscar tareas por texto (título o descripción).
6. Ordenar automáticamente las tareas por fecha de entrega más próxima.
7. Marcar tareas como favoritas/urgentes y destacarlas visualmente
   (por ejemplo con un color o ícono distinto).

Cómo espero que sea el código:
- Componentes de React pequeños, reutilizables y con una sola
  responsabilidad (por ejemplo: TaskCard, TaskForm, TaskList, TaskFilters).
- Tipado estricto con TypeScript, sin usar `any`.
- Manejo explícito de estados de carga y error donde corresponda.
- Nombres de archivos y componentes en PascalCase, variables y funciones
  en camelCase.
- Comentarios solo donde el código no se explique por sí solo.
- Diseño responsive, pensado primero para uso en celular.

Restricciones importantes:
- No agregues autenticación, backend ni servicios en la nube: todo debe
  funcionar 100% en el navegador con localStorage.
- No agregues librerías adicionales de gestión de estado (como Redux)
  salvo que sea estrictamente necesario; usar el estado nativo de React
  (useState/useReducer) alcanza para este proyecto.
- Antes de escribir código, mostrame primero la estructura de carpetas y
  componentes que proponés, para que la revise antes de que generes la
  implementación completa.
```

## Challenge de validación

Antes de aceptar el código generado por el agente de IA, voy a validar:

- **¿Funciona correctamente?** Probar crear, editar, eliminar y completar tareas, y verificar que los cambios se reflejen de inmediato en la interfaz.
- **¿Los datos se guardan correctamente?** Refrescar la página y confirmar que las tareas siguen ahí (persistencia en localStorage).
- **¿El ordenamiento y los filtros funcionan como se espera?** Verificar que las tareas se ordenen por fecha de entrega y que los filtros por materia/estado/prioridad devuelvan resultados correctos.
- **¿Es fácil de entender?** Revisar que los componentes estén bien separados, con nombres claros y sin lógica innecesariamente compleja.
- **¿Respeta la estructura y las convenciones pedidas?** Chequear PascalCase/camelCase, ausencia de `any`, y que no se hayan agregado dependencias no solicitadas (como un backend o una librería de estado global).
- **¿Hay manejo de errores?** Ver qué pasa si se intenta crear una tarea sin título o sin fecha, o si localStorage falla.
- **¿La interfaz es clara y responsive?** Probar la app en un tamaño de pantalla de celular y verificar que sea usable con el pulgar, sin scroll horizontal ni elementos cortados.

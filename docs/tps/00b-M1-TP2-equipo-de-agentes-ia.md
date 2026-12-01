# Diseñando un Equipo de Agentes IA
**Trabajo Práctico · Aplicación para la Gestión de Turnos Médicos Online**

**Objetivo:** comprender cómo diferentes agentes especializados pueden colaborar para resolver un problema complejo mediante inteligencia artificial distribuida, tomando como caso de estudio el desarrollo de una aplicación para gestionar turnos médicos online.

## 1. Agentes del equipo

Se propone un equipo de seis agentes especializados, coordinados por un Orquestador central:

- Orquestador (Coordinador Central)
- Agente de Requerimientos y Diseño
- Agente de Backend / Base de Datos
- Agente de Frontend / UX
- Agente de Notificaciones y Comunicación
- Agente de QA / Testing

## 2. Función de cada agente

### Orquestador (Coordinador Central)
- Recibe el objetivo general del proyecto y lo descompone en tareas concretas.
- Asigna cada tarea al agente especializado correspondiente.
- Define el orden de dependencias entre tareas (por ejemplo, el Frontend necesita conocer primero el modelo de datos del Backend).
- Integra los resultados parciales de todos los agentes en un producto coherente.
- Detecta conflictos entre entregables y los resuelve o redirige al agente correspondiente.
- Reporta el estado global del proyecto al usuario humano.

### Agente de Requerimientos y Diseño
- Traduce la idea de negocio en requerimientos funcionales concretos.
- Define los tipos de usuario: paciente, médico, administrador.
- Especifica los flujos principales: reservar, cancelar y reprogramar turnos.
- Establece las reglas de negocio: disponibilidad horaria, especialidades médicas, etc.
- Entrega al Orquestador un documento de especificaciones, insumo para los demás agentes.

### Agente de Backend / Base de Datos
- Diseña el modelo de datos: pacientes, médicos, turnos, especialidades, horarios.
- Define la API: endpoints para crear, consultar y cancelar turnos, autenticación de usuarios.
- Implementa la lógica de negocio, como la validación de superposición de turnos.
- Reporta al Orquestador el contrato de la API para que el Frontend lo consuma.

### Agente de Frontend / UX
- Diseña las pantallas: calendario de turnos, formulario de reserva, panel del médico y panel del administrador.
- Garantiza una interfaz accesible, considerando un público que incluye adultos mayores.
- Consume la API definida previamente por el Agente de Backend.

### Agente de Notificaciones y Comunicación
- Diseña el sistema de recordatorios de turnos vía email, SMS o WhatsApp.
- Gestiona confirmaciones y cancelaciones automáticas.
- Se coordina con el Backend para disparar notificaciones ante eventos (por ejemplo, la creación de un turno).

### Agente de QA / Testing
- Diseña casos de prueba: turnos duplicados, horarios inválidos, cancelaciones de último momento.
- Verifica la correcta integración entre Backend, Frontend y Notificaciones.
- Reporta bugs o inconsistencias al Orquestador, quien decide su reasignación.

## 3. ¿Cómo se comunicarían?

El flujo de trabajo es **centralizado**, con el Orquestador como nodo único de coordinación (modelo tipo *hub-and-spoke* o "estrella"). Cada agente recibe instrucciones claras, trabaja de forma autónoma en su especialidad y reporta sus avances únicamente al Orquestador, quien integra los resultados y gestiona las dependencias entre tareas.

```
                    ┌──────────────┐
                    │ ORQUESTADOR  │
                    └──────┬───────┘
     ┌──────────┬──────────┼──────────┬──────────┐
     ▼          ▼          ▼          ▼          ▼
Requerimientos Backend  Frontend   Notif.       QA
  y Diseño
```

### Etapas del flujo de comunicación

| Etapa | Qué pasa |
|---|---|
| 1. Instrucción inicial | El Orquestador recibe el objetivo del proyecto y genera la primera tarea para el Agente de Requerimientos y Diseño. |
| 2. Distribución de especificaciones | El Orquestador toma el resultado de Requerimientos y genera instrucciones concretas para Backend y Frontend, en paralelo o en secuencia según corresponda. |
| 3. Reporte de avances | Cada agente trabaja de forma autónoma en su dominio y devuelve al Orquestador un resultado estructurado: modelo de datos, mockups, endpoints documentados, etc. |
| 4. Gestión de dependencias | El Orquestador identifica que el Frontend depende del Backend, que las Notificaciones dependen de eventos del Backend, y que QA depende de la integración de los tres. Secuencia las tareas en consecuencia. |
| 5. Integración final | El Orquestador consolida todos los entregables parciales en la solución completa y la presenta al usuario humano. |
| 6. Iteración | Si QA reporta errores, el Orquestador reabre la tarea con el agente responsable. Los agentes nunca se comunican directamente entre sí: todo pasa por el Orquestador. |

### Ventajas y limitaciones del modelo

**Ventaja:** evita conflictos de comunicación directa entre agentes (nadie improvisa fuera de su rol) y mantiene trazabilidad total del proyecto, ya que el Orquestador tiene visibilidad de todas las tareas, su estado y sus dependencias.

**Limitación:** al ser centralizado, el Orquestador es un cuello de botella; si falla o se satura, todo el flujo se detiene. Una alternativa sería un modelo híbrido donde, por ejemplo, Backend y Frontend puedan negociar directamente el contrato de la API, reportando solo el acuerdo final al Orquestador.

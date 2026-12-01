# Diseñando una Automatización con IA
**Trabajo Práctico · Caso elegido: StreamFlix — Recomendador Inteligente de Películas**

## 1. Caso elegido y por qué

Elegí el Caso 1: StreamFlix – Recomendador Inteligente de Películas. Esta plataforma de streaming necesita ayudar a cada usuario a encontrar contenido relevante en un catálogo enorme, personalizando la experiencia de navegación.

Lo seleccioné porque es un ejemplo muy claro de automatización "invisible" que corre en segundo plano: la IA no reemplaza una tarea manual puntual, sino que sostiene una experiencia continua (la pantalla de inicio, las notificaciones, el orden del catálogo) que sería imposible de personalizar a mano para millones de usuarios. Además combina varios conceptos vistos en clase: disparadores por evento, uso de datos de comportamiento, un modelo de decisión (motor de recomendación), acciones automáticas y un punto claro de supervisión humana para casos sensibles (por ejemplo, contenido para audiencias infantiles o temáticas delicadas).

## 2. Problema a resolver

StreamFlix tiene un catálogo de miles de películas y series. La mayoría de los usuarios no sabe qué mirar, se pierde navegando entre categorías genéricas y termina abandonando la app sin encontrar nada interesante (lo que se conoce como "fricción de descubrimiento"). Esto genera menor tiempo de consumo, mayor tasa de cancelación de suscripciones (churn) y una experiencia percibida como poco personal, a pesar de que la plataforma sí cuenta con toda la información necesaria (historial de reproducción, calificaciones, búsquedas) para resolverlo.

El objetivo de la automatización es que la IA analice el comportamiento y las preferencias de cada usuario en tiempo real y le muestre, de forma automática, un catálogo personalizado y en constante actualización, sin que nadie del equipo de contenidos tenga que curar manualmente cada perfil.

## 3. Diagrama o flujo de la automatización

```
👤 USUARIO INTERACTÚA CON LA APP
   Mira, pausa, busca, califica o abandona una película
        ↓  Disparador (Trigger)
📡 EVENTO REGISTRADO
   Play, pausa, "terminado", rating, búsqueda, hora del día
        ↓  Recolección de datos
🗂️ LA IA RECIBE LOS DATOS
   Historial de visualización · perfil y preferencias · metadata del catálogo · contexto
        ↓  Procesamiento
🧠 MOTOR DE RECOMENDACIÓN (Modelo de IA)
   Analiza patrones y decide qué mostrar, en qué orden y cómo personalizar carátulas
        ↓  Decisión tomada
⚙️ ACCIONES AUTOMÁTICAS
   Actualiza el home · arma filas "Para vos" · envía notificación push/email · ajusta miniaturas
        ↓  Resultado visible
🎬 USUARIO VE Y REACCIONA
   Mira, ignora, califica con 👍/👎 la recomendación
        ↓  Casos de excepción
🧑‍💻 INTERVENCIÓN HUMANA
   Equipo de Producto/Data revisa métricas, sesgos, contenido sensible o quejas
        ↓  Retroalimentación continua
🔁 EL CICLO SE REPITE Y EL MODELO SE REENTRENA
```

## 4. Herramientas, APIs o servicios utilizados

| Herramienta / Servicio | Función dentro del proceso | Etapa |
|---|---|---|
| Motor de recomendación (Machine Learning: filtrado colaborativo + contenido) | Modelo entrenado que predice qué títulos le interesan a cada usuario según su historial y el de usuarios similares. | Decisión |
| Data warehouse / base de datos de eventos (ej. BigQuery, Snowflake) | Almacena en tiempo real cada interacción del usuario (plays, pausas, ratings, búsquedas). | Datos |
| Pipeline de streaming de eventos (ej. Kafka) | Captura y transmite los eventos del usuario apenas ocurren, disparando la automatización. | Disparador |
| Modelo de lenguaje / IA generativa (LLM) | Genera descripciones personalizadas, resúmenes o justificaciones ("Porque miraste...") y arma el texto de las notificaciones. | Acción |
| Sistema de personalización de imágenes (A/B testing de carátulas) | Elige automáticamente qué miniatura de una misma película mostrarle a cada usuario según sus gustos. | Acción |
| Servicio de notificaciones push / email marketing | Envía recomendaciones y recordatorios personalizados fuera de la app. | Acción |
| Dashboard de analítica y monitoreo (ej. Looker / Tableau) | Permite al equipo humano revisar métricas de engagement, quejas y posibles sesgos del modelo. | Supervisión humana |
| Panel de moderación de contenido | Espacio donde el equipo humano revisa y ajusta manualmente recomendaciones sensibles (ej. contenido infantil). | Supervisión humana |

## 5. Explicación paso a paso — Las 8 preguntas clave

**1. ¿Cuál es el problema a resolver?**
Los usuarios de StreamFlix se pierden en un catálogo enorme y no encuentran contenido relevante, lo que reduce el tiempo de uso y aumenta la cancelación de suscripciones (churn). La plataforma necesita personalizar automáticamente la experiencia de cada persona.

**2. ¿Qué evento inicia la automatización?**
El proceso se dispara todo el tiempo, ante múltiples eventos: el usuario abre la app (dispara una actualización del home), reproduce, pausa o termina un contenido, califica una película con 👍/👎, realiza una búsqueda, o simplemente pasa un tiempo determinado sin interactuar. Cada uno de estos eventos alimenta al sistema y puede disparar una nueva recomendación.

**3. ¿Qué información recibe la IA?**
(a) Historial de visualización (qué miró, cuánto tiempo, si abandonó a mitad de camino); (b) calificaciones explícitas (me gusta / no me gusta); (c) datos de perfil (edad declarada, idioma, perfiles infantiles); (d) metadata del catálogo (género, actores, director, duración, año, etiquetas temáticas); (e) contexto de uso (hora del día, dispositivo, día de la semana); y (f) señales agregadas de usuarios similares ("a quienes miraron X también les gustó Y").

**4. ¿Qué decisiones debería tomar?**
Qué títulos mostrar y en qué orden dentro de cada fila del home ("Para vos", "Tendencias", "Porque miraste X"); qué miniatura mostrar de cada título para maximizar el interés; si vale la pena enviar una notificación push o email, y con qué contenido; y cuándo un caso es demasiado ambiguo o sensible como para decidirlo solo (por ejemplo, contenido con clasificación por edad dudosa), derivándolo a revisión humana.

**5. ¿Qué servicios utilizarías?**
Un pipeline de eventos en tiempo real, un data warehouse para el historial, un motor de recomendación de Machine Learning, un modelo de lenguaje para generar descripciones y textos de notificaciones, un sistema de A/B testing para carátulas, servicios de push/email marketing y dashboards de analítica para el equipo humano (detalle en la sección 4).

**6. ¿Qué haría automáticamente?**
Actualiza en tiempo real las filas de recomendaciones del home; reordena el catálogo según el perfil de cada usuario; elige la carátula más atractiva para cada persona; genera y envía notificaciones personalizadas ("Nuevos episodios de la serie que te gusta"); y reentrena periódicamente el modelo con los nuevos datos de interacción.

**7. ¿Cuándo debe intervenir un humano?**
Cuando el sistema detecta baja confianza en una recomendación (ambigüedad de clasificación por edad o temática sensible); hay quejas o reportes de usuarios sobre contenido inadecuado; se detectan sesgos o "burbujas de filtro" en los reportes de monitoreo; se lanza contenido nuevo o una campaña especial que requiere curaduría editorial; o al revisar periódicamente las métricas globales de negocio (engagement, churn) para ajustar los objetivos del modelo.

**8. ¿Qué ventajas tendría?**
Para el usuario: descubre contenido relevante más rápido, reduce la frustración de "no saber qué mirar" y siente una experiencia más personal. Para la organización: aumenta el tiempo de consumo, reduce el churn, mejora el retorno de las inversiones en contenido y libera al equipo humano de la curaduría manual para enfocarse en decisiones estratégicas y casos límite.

## 6. Beneficios esperados

**Para los usuarios**
- Encuentran contenido de su interés en menos tiempo, con menor esfuerzo de búsqueda.
- Descubren títulos que no hubieran buscado por sí mismos (efecto "serendipia curada").
- Perciben una experiencia más personal y adaptada a sus gustos y momento del día.
- Reciben notificaciones relevantes en lugar de spam genérico.

**Para StreamFlix**
- Aumento del tiempo de consumo (watch time) y de la frecuencia de uso.
- Reducción de la tasa de cancelación de suscripciones (churn).
- Mejor aprovechamiento del catálogo: los títulos "de nicho" llegan al público correcto.
- Datos más ricos para negociar licencias y decidir qué producir a futuro.
- Menor carga operativa: el equipo de contenidos deja de curar manualmente cada perfil.

## 7. Posibles mejoras futuras

- **Recomendaciones conversacionales:** un asistente al que el usuario le pida en lenguaje natural ("quiero algo corto y divertido para ver con mis hijos").
- **Personalización grupal:** detectar cuando varias personas del hogar miran juntas y sugerir contenido que combine los gustos del grupo.
- **Explicabilidad:** mostrarle al usuario, en lenguaje simple, por qué se le recomienda cada título.
- **Recomendaciones multimodales:** incorporar señales de audio/video (ej. escenas que el usuario rebobina).
- **Detección proactiva de fatiga de contenido:** identificar cuándo un usuario está por cancelar y disparar una recomendación o beneficio de retención.
- **Integración con redes sociales:** sugerir contenido según tendencias entre amigos, respetando la privacidad.
- **Auditorías automáticas de sesgo:** un segundo modelo que monitoree al motor de recomendación y alerte sobre burbujas de filtro o falta de diversidad.

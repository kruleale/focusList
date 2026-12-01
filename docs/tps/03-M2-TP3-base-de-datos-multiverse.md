# TP n° 3 — Diseño de la base de datos de "Multiverse"

## 0. El problema en una línea
Registrar **personajes** de ficción, el **universo** al que pertenecen, sus **poderes** y su **nivel de peligrosidad**, de forma que se puedan responder estas 4 preguntas:

1. ¿Qué personajes pertenecen a este universo?
2. ¿Qué poderes tiene este personaje?
3. ¿Qué personajes tienen determinado poder?
4. ¿Cuáles son los personajes más peligrosos?

---

## 1. Entidades

| Entidad | Por qué es una entidad |
|---|---|
| **Universo** | Muchos personajes comparten el mismo universo (Marvel, Dragon Ball…). Si el nombre del universo se escribiera dentro de cada personaje, se repetiría y podría quedar escrito de formas distintas ("Marvel" / "marvel" / "MCU"). |
| **Personaje** | Es el centro de la aplicación. |
| **Poder** | Un mismo poder ("Vuelo") lo tienen muchos personajes. Tiene que existir una sola vez y poder buscarse. |
| **NivelPeligrosidad** | Es una clasificación fija (Bajo, Medio, Alto, Extremo). Separarla evita que se escriba distinto en cada personaje y permite ordenar de más a menos peligroso. |
| **PersonajePoder** | Es la tabla intermedia que resuelve la relación N:M entre Personaje y Poder (ver punto 4). |

---

## 2 y 3. Atributos y tipos de dato

### Universo
| Atributo | Tipo | Notas |
|---|---|---|
| **id** | INTEGER | **PK** |
| nombre | TEXT | Obligatorio y único (no puede haber dos "Marvel") |
| tipo | TEXT | Anime, película, videojuego, cómic, serie, libro |
| descripcion | TEXT | Opcional |

### Personaje
| Atributo | Tipo | Notas |
|---|---|---|
| **id** | INTEGER | **PK** |
| nombre | TEXT | Obligatorio (ej. "Peter Parker") |
| alias | TEXT | Opcional (ej. "Spider-Man") |
| descripcion | TEXT | Opcional |
| fecha_primera_aparicion | DATE | Opcional |
| imagen_url | TEXT | Opcional, para mostrar la tarjeta del personaje |
| universo_id | INTEGER | **FK → Universo.id**, obligatorio |
| nivel_peligrosidad_id | INTEGER | **FK → NivelPeligrosidad.id**, obligatorio |

### Poder
| Atributo | Tipo | Notas |
|---|---|---|
| **id** | INTEGER | **PK** |
| nombre | TEXT | Obligatorio y único (ej. "Vuelo", "Telequinesis") |
| descripcion | TEXT | Opcional |

### NivelPeligrosidad
| Atributo | Tipo | Notas |
|---|---|---|
| **id** | INTEGER | **PK** |
| nombre | TEXT | Obligatorio y único: Bajo, Medio, Alto, Extremo |
| orden | INTEGER | 1 = menos peligroso … 4 = más peligroso. Sirve para ordenar. |

### PersonajePoder (tabla intermedia)
| Atributo | Tipo | Notas |
|---|---|---|
| **personaje_id** | INTEGER | **PK compuesta**, FK → Personaje.id |
| **poder_id** | INTEGER | **PK compuesta**, FK → Poder.id |

> Que la PK sea la combinación (personaje_id, poder_id) impide cargar el mismo poder dos veces al mismo personaje.

**Qué decidí NO guardar:** la cantidad de poderes de un personaje o la cantidad de personajes de un universo. Son datos que se pueden **calcular**; si se guardaran, habría que mantenerlos actualizados a mano y podrían quedar desincronizados.

---

## 4. Primary keys y relaciones

### Primary keys
- **Universo, Personaje, Poder, NivelPeligrosidad:** `id` INTEGER autoincremental. Uso un id numérico y no el nombre porque los nombres se pueden repetir (dos personajes "Link" en universos distintos) o cambiar con el tiempo.
- **PersonajePoder:** PK compuesta `(personaje_id, poder_id)`.

### Relaciones

| Relación | Tipo | Explicación |
|---|---|---|
| Universo — Personaje | **1 : N** | Un universo tiene muchos personajes; cada personaje pertenece a un solo universo. FK `universo_id` en Personaje. |
| NivelPeligrosidad — Personaje | **1 : N** | Un nivel lo comparten muchos personajes; cada personaje tiene un solo nivel. FK `nivel_peligrosidad_id` en Personaje. |
| Personaje — Poder | **N : M** | La consigna lo dice: "un personaje puede tener varios poderes y un mismo poder puede aparecer en distintos personajes". Se resuelve con la tabla intermedia **PersonajePoder** (dos relaciones 1:N). |
| 1 : 1 | — | No hace falta ninguna. No hay información que corresponda a exactamente un solo registro de otra entidad y que convenga separar. |

### Diagrama

```
┌──────────────┐ 1          N ┌───────────────────────┐ 1          N ┌────────────────┐ N          1 ┌─────────┐
│   Universo   │──────────────│       Personaje       │──────────────│ PersonajePoder │──────────────│  Poder  │
│──────────────│              │───────────────────────│              │────────────────│              │─────────│
│ PK id        │              │ PK id                 │              │ PK,FK pers._id │              │ PK id   │
│ nombre       │              │ nombre                │              │ PK,FK poder_id │              │ nombre  │
│ tipo         │              │ alias                 │              └────────────────┘              │ descrip.│
│ descripcion  │              │ descripcion           │                                              └─────────┘
└──────────────┘              │ fecha_primera_apar.   │
                              │ imagen_url            │
                              │ FK universo_id        │
                              │ FK nivel_peligrosidad │
                              └───────────────────────┘
                                          │ N
                                          │
                                          │ 1
                              ┌───────────────────────┐
                              │   NivelPeligrosidad   │
                              │───────────────────────│
                              │ PK id                 │
                              │ nombre                │
                              │ orden                 │
                              └───────────────────────┘
```

---

## 5. ¿Responde las 4 preguntas del negocio?

| Pregunta | Cómo se responde con el modelo |
|---|---|
| ¿Qué personajes pertenecen a este universo? | Se buscan en **Personaje** los registros cuyo `universo_id` sea el del universo elegido. |
| ¿Qué poderes tiene este personaje? | Se buscan en **PersonajePoder** las filas con ese `personaje_id`, y con cada `poder_id` se obtiene el nombre en **Poder**. |
| ¿Qué personajes tienen determinado poder? | El camino inverso: en **PersonajePoder** se buscan las filas con ese `poder_id`, y con cada `personaje_id` se llega a **Personaje**. |
| ¿Cuáles son los personajes más peligrosos? | Se une **Personaje** con **NivelPeligrosidad** y se ordena por `orden` de mayor a menor (o se filtran solo los de nivel "Extremo"). |

---

## 6. Revisión del modelo

| Pregunta de la consigna | Respuesta |
|---|---|
| ¿Estamos repitiendo información? | No. El nombre del universo, del poder y del nivel se guarda una sola vez; los personajes solo guardan el **id**. |
| ¿Metimos varios valores dentro de un mismo campo? | No. Los poderes **no** se guardan como `"vuelo, fuerza, rayos"` dentro de Personaje: cada par personaje-poder es una fila de **PersonajePoder**. |
| ¿Hay datos que deberían estar separados? | Se separaron Universo, Poder y NivelPeligrosidad. `tipo` de Universo quedó como TEXT porque es un dato simple; si en el futuro se quiere filtrar mucho por tipo, se podría pasar a su propia entidad. |
| ¿Podemos responder las 4 preguntas? | Sí (ver punto 5). |

### Decisiones discutibles (y por qué elegí lo que elegí)
- **¿La peligrosidad es del personaje o del poder?** La pregunta del negocio es "¿cuáles son los *personajes* más peligrosos?", así que la puse en el personaje. Si además se quisiera clasificar cada poder, se podría agregar `nivel_peligrosidad_id` también a Poder sin romper nada.
- **Un personaje en varios universos** (por ejemplo, los crossovers): lo dejé en un solo universo porque la consigna dice "saber a qué universo pertenecen" (en singular). Si hiciera falta, Personaje–Universo pasaría a ser N:M con otra tabla intermedia.

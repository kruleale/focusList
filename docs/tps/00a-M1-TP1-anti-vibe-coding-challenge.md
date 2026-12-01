# Anti Vibe Coding Challenge

---

## Caso elegido 1 — Pokédex con favoritos (Frontend)

### Prompt original

> "Haceme una app de Pokémon con favoritos."

---

### Prompt mejorado

> Creá una aplicación web de Pokédex usando **React** (Create React App o Vite).
>
> **Datos a mostrar por Pokémon:**
> - Nombre, imagen oficial (front sprite de PokéAPI), número de Pokédex, tipos (fire, water, etc.) y estadísticas base (HP, Ataque, Defensa, Velocidad).
>
> **Funcionalidades requeridas:**
> 1. Listado paginado de los primeros 151 Pokémon consumiendo `https://pokeapi.co/api/v2/pokemon?limit=151`.
> 2. Buscador por nombre en tiempo real (filtrado del lado del cliente).
> 3. Botón de favorito (corazón) por cada tarjeta; los favoritos se persisten en `localStorage` bajo la clave `"pokedex_favorites"` como array de IDs numéricos.
> 4. Vista separada "Mis Favoritos" que muestra únicamente los Pokémon marcados.
> 5. Manejo de errores: si la API falla, mostrar un mensaje de error visible y un botón "Reintentar".
> 6. Estado de carga: skeleton cards o spinner mientras se obtienen los datos.
>
> **Estructura de componentes:**
> - `App.jsx` — enrutamiento y estado global de favoritos.
> - `PokemonCard.jsx` — tarjeta individual, recibe props: `id`, `name`, `isFavorite`, `onToggleFavorite`.
> - `PokemonList.jsx` — grid de tarjetas con búsqueda.
> - `FavoritesView.jsx` — lista filtrada de favoritos.
> - `useFavorites.js` — custom hook que gestiona el estado y la sincronización con `localStorage`.
>
> **Diseño:**
> - Responsive: grid de 2 columnas en mobile, 4 en desktop.
> - Sin librerías de UI externas (solo CSS modules o styled-components).
> - Paleta basada en los colores de cada tipo de Pokémon (grass → verde, fire → rojo, etc.).
>
> **Restricciones:**
> - No usar Redux ni Context API para este proyecto; solo props y el custom hook.
> - No almacenar datos sensibles en `localStorage`.
> - Todos los fetch deben tener manejo de errores con `try/catch`.

---

### Qué información agregué

| Información añadida | Por qué importa |
|---|---|
| Framework específico (React + Vite) | Evita que la IA elija tecnologías incompatibles con el entorno del proyecto o genere código HTML plano. |
| Endpoint exacto de PokéAPI y límite de resultados | Sin esto, la IA podría inventar una URL, usar otro límite arbitrario o no paginar correctamente. |
| Campos de datos a mostrar | Define el contrato de datos; sin esto el código puede fetchear información innecesaria o perder campos clave. |
| Clave de localStorage y formato (array de IDs) | Garantiza que la persistencia sea predecible y no colisione con otras claves de la app. |
| Estructura de componentes y props | Produce código modular y testeable en lugar de un único archivo con todo mezclado. |
| Requisitos de responsive y paleta por tipo | El diseño no queda librado al azar; hay criterios concretos de UX. |
| Restricción de no usar Redux/Context | Evita sobreingeniería para un proyecto de esta escala y facilita la evaluación. |
| Manejo de errores y estado de carga | Son requisitos de producción frecuentemente omitidos en prompts vagos. |

---

### Riesgos del prompt original

- **Ambigüedad tecnológica:** la IA podría generar HTML/JS puro, Vue, o React con distintas versiones incompatibles.
- **Sin contrato de datos:** los campos mostrados dependerían del "criterio" de la IA, generando inconsistencias.
- **Favoritos sin persistencia real:** podría implementarse solo en estado de React (se pierde al recargar).
- **Sin manejo de errores:** si la PokéAPI tiene downtime, la app falla silenciosamente.
- **Componente monolítico:** un prompt vago tiende a producir un único archivo de 300+ líneas, difícil de mantener.
- **Diseño no responsive:** sin indicación, el layout puede romperse en mobile.
- **Colisión de localStorage:** sin una clave definida, podría sobreescribir datos de otras apps en el mismo dominio.

---

### Código generado

**`src/hooks/useFavorites.js`**
```javascript
import { useState, useEffect } from "react";

const STORAGE_KEY = "pokedex_favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (err) {
      console.error("No se pudo guardar en localStorage:", err);
    }
  }, [favorites]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  return { favorites, toggleFavorite };
}
```

**`src/components/PokemonCard.jsx`**
```jsx
import styles from "./PokemonCard.module.css";

const TYPE_COLORS = {
  fire: "#F08030", water: "#6890F0", grass: "#78C850",
  electric: "#F8D030", psychic: "#F85888", ice: "#98D8D8",
  dragon: "#7038F8", dark: "#705848", fairy: "#EE99AC",
  normal: "#A8A878", fighting: "#C03028", flying: "#A890F0",
  poison: "#A040A0", ground: "#E0C068", rock: "#B8A038",
  bug: "#A8B820", ghost: "#705898", steel: "#B8B8D0",
};

export function PokemonCard({ id, name, types, stats, isFavorite, onToggleFavorite }) {
  const primaryType = types[0];
  const cardColor = TYPE_COLORS[primaryType] ?? "#A8A878";

  return (
    <article
      className={styles.card}
      style={{ borderTop: `4px solid ${cardColor}` }}
      aria-label={`Pokémon ${name}`}
    >
      <button
        className={styles.favoriteBtn}
        onClick={() => onToggleFavorite(id)}
        aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>

      <img
        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
        alt={name}
        width={96}
        height={96}
      />

      <p className={styles.number}>#{String(id).padStart(3, "0")}</p>
      <h2 className={styles.name}>{name}</h2>

      <div className={styles.types}>
        {types.map((type) => (
          <span
            key={type}
            className={styles.type}
            style={{ backgroundColor: TYPE_COLORS[type] ?? "#A8A878" }}
          >
            {type}
          </span>
        ))}
      </div>

      <ul className={styles.stats}>
        {stats.map(({ stat, base_stat }) => (
          <li key={stat.name}>
            <span>{stat.name}</span>
            <span>{base_stat}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
```

**`src/components/PokemonList.jsx`**
```jsx
import { useState, useEffect } from "react";
import { PokemonCard } from "./PokemonCard";
import styles from "./PokemonList.module.css";

const RELEVANT_STATS = ["hp", "attack", "defense", "speed"];

export function PokemonList({ favorites, onToggleFavorite }) {
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchPokemon = async () => {
    setLoading(true);
    setError(null);
    try {
      const listRes = await fetch("https://pokeapi.co/api/v2/pokemon?limit=151");
      if (!listRes.ok) throw new Error("Error al obtener la lista de Pokémon");
      const listData = await listRes.json();

      const details = await Promise.all(
        listData.results.map((p) =>
          fetch(p.url).then((r) => {
            if (!r.ok) throw new Error(`Error al obtener ${p.name}`);
            return r.json();
          })
        )
      );

      const parsed = details.map((d) => ({
        id: d.id,
        name: d.name,
        types: d.types.map((t) => t.type.name),
        stats: d.stats.filter((s) => RELEVANT_STATS.includes(s.stat.name)),
      }));

      setPokemonList(parsed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPokemon(); }, []);

  const filtered = pokemonList.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p className={styles.status}>Cargando Pokémon...</p>;
  if (error) return (
    <div className={styles.error}>
      <p>⚠️ {error}</p>
      <button onClick={fetchPokemon}>Reintentar</button>
    </div>
  );

  return (
    <section>
      <input
        type="search"
        placeholder="Buscar por nombre..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={styles.search}
        aria-label="Buscar Pokémon"
      />
      <div className={styles.grid}>
        {filtered.map((p) => (
          <PokemonCard
            key={p.id}
            {...p}
            isFavorite={favorites.includes(p.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}
```

**`src/App.jsx`**
```jsx
import { useState } from "react";
import { useFavorites } from "./hooks/useFavorites";
import { PokemonList } from "./components/PokemonList";
import { FavoritesView } from "./components/FavoritesView";
import styles from "./App.module.css";

export default function App() {
  const [view, setView] = useState("all"); // "all" | "favorites"
  const { favorites, toggleFavorite } = useFavorites();

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>Pokédex</h1>
        <nav>
          <button onClick={() => setView("all")} aria-current={view === "all"}>
            Todos
          </button>
          <button onClick={() => setView("favorites")} aria-current={view === "favorites"}>
            Favoritos ({favorites.length})
          </button>
        </nav>
      </header>

      <main>
        {view === "all" ? (
          <PokemonList favorites={favorites} onToggleFavorite={toggleFavorite} />
        ) : (
          <FavoritesView favorites={favorites} onToggleFavorite={toggleFavorite} />
        )}
      </main>
    </div>
  );
}
```

---

### Validación personal

**¿Entiendo el código?**

Sí. El flujo es claro:
1. `useFavorites` encapsula el estado de favoritos y lo sincroniza con `localStorage` en cada cambio via `useEffect`.
2. `PokemonList` hace dos niveles de fetch: primero la lista de 151 Pokémon, luego los detalles de cada uno en paralelo con `Promise.all`.
3. Los componentes son "tontos" (reciben todo por props) y el estado vive en `App` o en el custom hook.

**Qué validaría antes de usarlo en producción:**

| Punto a validar | Por qué |
|---|---|
| **Rate limiting de PokéAPI** | `Promise.all` con 151 requests simultáneos puede superar el límite de la API; considerar batches de 20. |
| **Manejo de localStorage lleno** | El `try/catch` existe, pero debería loguear el error de forma más visible al usuario. |
| **Accesibilidad** | Verificar con Lighthouse y un lector de pantalla que los `aria-label` en botones de favoritos sean anunciados correctamente. |
| **Test del estado de error** | Simular fallo de red (DevTools → Offline) y confirmar que el botón "Reintentar" funciona. |
| **Persistencia entre sesiones** | Abrir la app, marcar favoritos, cerrar el tab, volver a abrirlo y confirmar que los favoritos se mantienen. |
| **Mobile responsive** | Testear en viewport de 375px (iPhone SE) que el grid no se rompe. |
| **Caso borde: sin favoritos** | La vista "Favoritos" debería mostrar un estado vacío amigable, no un grid en blanco. |

---
---

## Caso elegido 2 — Login seguro en Node (Seguridad)

### Prompt original

> "Haceme un login rápido en Node."

---

### Prompt mejorado

> Implementá un endpoint de **autenticación (login)** en **Node.js con Express**.
>
> **Stack:**
> - Node.js 20 + Express 4
> - `bcrypt` (v5) para hashing de contraseñas (salt rounds: 12)
> - `jsonwebtoken` para emitir JWT firmados con secreto almacenado en variable de entorno `JWT_SECRET`
> - `express-validator` para validación de entrada
>
> **Endpoint requerido:** `POST /auth/login`
>
> **Body esperado (JSON):**
> ```json
> { "email": "user@example.com", "password": "miContraseña123" }
> ```
>
> **Comportamiento:**
> 1. Validar que `email` sea un email válido y `password` tenga al menos 8 caracteres. Si no, responder `400` con los errores de validación.
> 2. Buscar al usuario en la base de datos **solo por email** (no exponer si el usuario existe o no con mensajes diferenciados).
> 3. Comparar la contraseña con `bcrypt.compare`. Si falla o el usuario no existe, responder siempre `401` con el mensaje genérico: `"Credenciales inválidas"`.
> 4. Si es correcto, emitir un JWT con payload `{ sub: userId, email }`, expiración de `15 minutos`, firmado con `JWT_SECRET`.
> 5. Emitir también un `refreshToken` (JWT de 7 días) y enviarlo como cookie `HttpOnly; Secure; SameSite=Strict`.
>
> **Qué NO debe hacer:**
> - No almacenar contraseñas en texto plano ni con MD5/SHA1.
> - No retornar mensajes de error que diferencien "usuario no encontrado" vs "contraseña incorrecta".
> - No incluir datos sensibles (contraseña hasheada, roles internos) en el payload del JWT.
> - No exponer el stack trace en respuestas de error en producción.
> - No usar `Math.random()` para tokens de ningún tipo.
>
> **Estructura de archivos:**
> ```
> src/
>   routes/auth.routes.js     ← definición de rutas
>   controllers/auth.controller.js ← lógica del endpoint
>   middleware/validate.js    ← middleware de validación con express-validator
>   services/token.service.js ← lógica de emisión/verificación de JWT
> ```
>
> **Base de datos:** Usá una función stub `getUserByEmail(email)` que retorne un objeto `{ id, email, passwordHash }` o `null`; no implementes la capa de DB real, pero dejá el código listo para reemplazarla.

---

### Qué información agregué

| Información añadida | Por qué importa |
|---|---|
| Framework y versiones exactas (Express 4, Node 20) | Evita generar código con APIs deprecated o incompatibles. |
| Librería de hashing específica (`bcrypt` v5, salt 12) | Sin esto, la IA puede usar MD5, SHA1, o bcrypt con salt rounds inseguros (ej: 1). |
| JWT con expiración corta (15min) + refresh token | Un access token sin expiración es una vulnerabilidad crítica. |
| Cookie HttpOnly/Secure/SameSite para refresh token | Impide que JavaScript acceda al token (mitigación de XSS). |
| Mensaje genérico de error 401 | Evita user enumeration attack (saber si un email está registrado). |
| Validación de input con express-validator | Sin validación, un email malformado o contraseña vacía puede crashear la app o generar comportamientos inesperados. |
| Lista explícita de qué NO debe hacer | Las restricciones negativas son tan importantes como los requisitos positivos en seguridad. |
| Función stub para DB | Separa la responsabilidad y permite testear sin conectar una DB real. |
| Estructura de archivos | Evita un archivo monolítico de 300 líneas imposible de auditar. |

---

### Riesgos del prompt original

- **Contraseña en texto plano:** el caso más frecuente; la IA puede guardar la password sin hashear si no se le indica lo contrario.
- **Sin JWT o con tokens eternos:** puede implementar sesiones sin expiración o tokens sin firma.
- **User enumeration:** mensajes de error distintos para "usuario no existe" vs "contraseña incorrecta" filtran información.
- **Sin validación de input:** permite SQL injection, NoSQL injection, o crashes por inputs malformados.
- **Stack trace expuesto:** `res.json({ error: err })` en producción revela paths, nombres de librerías y versiones.
- **Secreto hardcodeado:** `jwt.sign(payload, "secreto123")` directamente en el código.
- **Refresh token en localStorage:** vulnerable a XSS; debe ser cookie HttpOnly.
- **Sin rate limiting:** el endpoint queda expuesto a ataques de fuerza bruta.

---

### Código generado

**`src/services/token.service.js`**
```javascript
const jwt = require("jsonwebtoken");

const ACCESS_EXPIRY = "15m";
const REFRESH_EXPIRY = "7d";

function signAccessToken(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET no está definido en las variables de entorno");
  return jwt.sign(payload, secret, { expiresIn: ACCESS_EXPIRY });
}

function signRefreshToken(payload) {
  const secret = process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET no está definido");
  return jwt.sign(payload, secret, { expiresIn: REFRESH_EXPIRY });
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = { signAccessToken, signRefreshToken, verifyToken };
```

**`src/middleware/validate.js`**
```javascript
const { validationResult } = require("express-validator");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

module.exports = { validate };
```

**`src/controllers/auth.controller.js`**
```javascript
const bcrypt = require("bcrypt");
const { signAccessToken, signRefreshToken } = require("../services/token.service");

// Stub: reemplazar por consulta real a la base de datos
async function getUserByEmail(email) {
  // Ejemplo de dato de prueba — NO usar en producción
  if (email === "test@example.com") {
    return {
      id: "usr_001",
      email: "test@example.com",
      // Hash de "contraseña123" con bcrypt salt 12
      passwordHash: "$2b$12$exampleHashAquiGeneradaConBcrypt",
    };
  }
  return null;
}

const GENERIC_ERROR = "Credenciales inválidas";

async function login(req, res) {
  const { email, password } = req.body;

  try {
    const user = await getUserByEmail(email);

    // Comparar siempre (aunque user sea null) para evitar timing attacks
    const dummyHash = "$2b$12$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
    const hashToCompare = user ? user.passwordHash : dummyHash;
    const passwordMatch = await bcrypt.compare(password, hashToCompare);

    if (!user || !passwordMatch) {
      return res.status(401).json({ error: GENERIC_ERROR });
    }

    const tokenPayload = { sub: user.id, email: user.email };
    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en ms
    });

    return res.status(200).json({ accessToken });
  } catch (err) {
    console.error("[auth/login] Error interno:", err);
    // No exponer detalles del error en producción
    return res.status(500).json({ error: "Error interno del servidor" });
  }
}

module.exports = { login };
```

**`src/routes/auth.routes.js`**
```javascript
const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { login } = require("../controllers/auth.controller");

const router = Router();

const loginValidations = [
  body("email")
    .isEmail().withMessage("Email inválido")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 8 }).withMessage("La contraseña debe tener al menos 8 caracteres")
    .trim(),
];

router.post("/login", loginValidations, validate, login);

module.exports = router;
```

**`src/app.js`**
```javascript
require("dotenv").config();
const express = require("express");
const authRoutes = require("./routes/auth.routes");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/auth", authRoutes);

// Middleware de error global — nunca expone stack en producción
app.use((err, req, res, _next) => {
  console.error(err);
  const status = err.status ?? 500;
  const message = process.env.NODE_ENV === "production"
    ? "Error interno del servidor"
    : err.message;
  res.status(status).json({ error: message });
});

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
```

---

### Validación personal

**¿Entiendo el código?**

Sí. El flujo es:

1. La request llega a `POST /auth/login` → pasa por las validaciones de `express-validator` → si hay errores, responde `400`.
2. El controller busca al usuario por email. **Siempre ejecuta `bcrypt.compare`**, incluso si el usuario no existe (con un hash dummy), para evitar que un atacante deduzca si el email existe midiendo el tiempo de respuesta (timing attack).
3. Si las credenciales son correctas, emite un access token (15min) y un refresh token (7 días). El refresh token va en una cookie `HttpOnly` para que JavaScript no pueda leerla.

**Qué validaría antes de usarlo en producción:**

| Punto a validar | Por qué |
|---|---|
| **Variables de entorno en producción** | Confirmar que `JWT_SECRET` tiene al menos 32 caracteres aleatorios y no está commiteado al repo (`.env` en `.gitignore`). |
| **Hash dummy realista** | El hash dummy debe ser un hash bcrypt válido real para que `bcrypt.compare` no arroje error y tome el mismo tiempo. Generarlo con `bcrypt.hashSync("dummy", 12)`. |
| **Rate limiting** | Agregar `express-rate-limit` al endpoint de login (ej: 10 intentos por IP cada 15 minutos). Sin esto, el endpoint es vulnerable a fuerza bruta. |
| **Test de user enumeration** | Medir el tiempo de respuesta con un email existente vs. uno inexistente y confirmar que no hay diferencia estadísticamente significativa. |
| **HTTPS en producción** | La cookie `Secure` solo se envía por HTTPS; confirmar que el servidor tiene TLS configurado. |
| **Reemplazo del stub de DB** | La función `getUserByEmail` debe reemplazarse por una consulta real con query parametrizada para evitar SQL injection. |
| **Rotación de refresh tokens** | En un sistema real, los refresh tokens deben invalidarse al usarse (one-time use) y almacenarse en DB para poder revocarlos. |
| **Auditoría de dependencias** | Correr `npm audit` para verificar que `bcrypt`, `jsonwebtoken` y `express-validator` no tengan CVEs conocidos en las versiones utilizadas. |

# DiscoverIt · Backend

API REST de DiscoverIt, una plataforma para descubrir y recomendar lugares de Rosario.

**Stack:** Node.js 20 · Express 4 · Sequelize 6 (MySQL o Postgres) · JWT · express-validator · Jest + Supertest

## Requisitos

- Node.js 20 o superior
- MySQL 8 corriendo y una base de datos creada (por ejemplo `discover_it`)

## Instalación

```bash
npm install
cp .env.example .env    # completar las credenciales de MySQL, JWT_SECRET y el admin
npm run db:migrate      # crea las tablas
npm run db:seed         # categorías, lugares de Rosario y el usuario administrador
```

## Uso

```bash
npm start      # levanta la API en http://localhost:3000/api
npm run dev    # igual, pero se reinicia al guardar cambios
```

La documentación interactiva de la API (OpenAPI/Swagger) queda en **http://localhost:3000/api-docs**.

## Tests

```bash
npm test                # 145 tests (unitarios + integración)
npm run test:coverage   # igual, con reporte de cobertura en coverage/index.html
```

Corren contra SQLite en memoria: no necesitan MySQL ni tocan tu base. Cobertura actual: 99% de sentencias, 100% de líneas y funciones.

| Archivo (`tests/`) | Qué verifica |
|---|---|
| `unit/auth-middleware` | Token ausente, falsificado o válido; acceso de admin |
| `unit/calculate-average` | Cálculo y redondeo del rating |
| `unit/error-handler` | Cada tipo de error se traduce al código HTTP correcto sin filtrar detalles internos |
| `unit/pick-defined` | Updates parciales que no pisan datos con `undefined` |
| `integration/auth` | Registro, login, emails duplicados, tokens vencidos o falsificados, escalada de privilegios |
| `integration/categories` | CRUD completo, nombres únicos, permisos por rol, no borrar categorías en uso |
| `integration/places` | CRUD, validaciones, filtros por categoría y texto |
| `integration/recommendations` | Puntaje de 1 a 5, una por usuario, autoría, moderación del admin, recálculo del rating |
| `integration/preferred-categories` | Categorías preferidas del usuario: guardar, reemplazar, vaciar, validaciones y borrado en cascada |
| `unit/auth-rate-limit` | Límite de intentos en login y registro |
| `unit/env-config` | El secreto del JWT debe ser largo en producción |
| `integration/users-and-favorites` | Perfil, baja con borrado en cascada, favoritos por usuario, estadísticas |
| `integration/api-errors` | 404 en JSON, JSON mal formado, inyección SQL, CORS, documentación publicada |
| `integration/recommend-place-flow` | Caso de uso completo: el admin publica un lugar y un usuario lo recomienda |

## Datos de demostración

`npm run db:seed` carga 66 lugares reales de Rosario (con sus coordenadas) y 10 usuarios de prueba con perfil, categorías preferidas, recomendaciones y favoritos, para poder mostrar la app funcionando. Se puede correr varias veces sin duplicar nada.

| Usuario | Email | Contraseña |
|---|---|---|
| lucia, martin, sofia, tomas, valentina, joaquin, camila, nicolas, agustina, facundo | `<usuario>@demo.com` (por ejemplo `lucia@demo.com`) | `Demo1234` |

El administrador sale de `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Los datos de lugares vienen de © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (licencia ODbL) y las fotos de Wikimedia Commons, cada una con su licencia.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de la API (por defecto 3000) |
| `CORS_ORIGIN` | URL del frontend autorizada (por defecto `http://localhost:4200`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión a MySQL |
| `DATABASE_URL` | Conexión a Postgres con SSL (por ejemplo Neon). Si está definida, reemplaza a las variables `DB_*` |
| `AUTH_RATE_LIMIT` | Intentos de login y registro por IP cada 15 minutos (20 en producción, 1000 en desarrollo) |
| `JWT_SECRET` | Clave para firmar los tokens (obligatoria; en producción, mínimo 32 caracteres) |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `24h`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credenciales del administrador que crea el seeder |

## Arquitectura

La API está organizada en capas. Cada request atraviesa estas capas en orden:

```
routes/        define la URL, el nivel de acceso y las reglas de validación
validators/    reglas de express-validator para cada recurso
controllers/   traduce el request HTTP a una llamada al service y arma la respuesta
services/      lógica de negocio (único lugar que usa los modelos)
models/        modelos de Sequelize y sus asociaciones
middlewares/   autenticación (JWT y rol admin), validación y manejo global de errores
migrations/    cambios del esquema de la base, versionados
seeders/       datos iniciales
```

Los errores se responden siempre con el mismo formato: `{ "error": "mensaje" }`. Los de validación agregan `details` con el campo y el motivo.

## Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET / PUT / DELETE | `/api/users/me` (incluye las categorías preferidas, con `categoryIds` al editar) | Usuario |
| GET | `/api/categories`, `/api/categories/:id` | Público |
| POST / PUT / DELETE | `/api/categories[/:id]` | Admin |
| GET | `/api/places?categoryId=&search=`, `/api/places/:id` | Público |
| POST / PUT / DELETE | `/api/places[/:id]` | Admin |
| GET | `/api/places/:placeId/recommendations` | Público |
| POST | `/api/places/:placeId/recommendations` | Usuario |
| PUT | `/api/recommendations/:id` | Autor |
| DELETE | `/api/recommendations/:id` | Autor o admin |
| GET | `/api/favorites` | Usuario |
| POST / DELETE | `/api/favorites/:placeId` | Usuario |
| GET | `/api/admin/stats` | Admin |

El detalle de cada endpoint, con sus cuerpos y respuestas, está en `/api-docs` y en [`docs/openapi.yaml`](docs/openapi.yaml).

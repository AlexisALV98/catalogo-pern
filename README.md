# Catálogo de productos PERN

Práctica guiada · Unidad 4 · Ingeniería de Software · TECNM Celaya

Aplicación para consultar, crear, editar y eliminar productos (nombre, precio e imagen por URL) con **PostgreSQL (Neon) + Express + React + Node**, con **Drizzle ORM** para el acceso a datos y **inicio de sesión y roles**: el visitante consulta y el administrador crea, edita y elimina.

🌐 **App publicada:** `<https://tu-app.onrender.com>`

| Jornada | Historia | Estado |
|---------|----------|--------|
| 1 | HU01 · Consultar catálogo | ✅ `u4-j1` |
| 2 | HU02 · Dar de alta | ✅ `u4-j2` |
| 3 | HU03 · Editar | ✅ `u4-j3` |
| 4 | HU04 · Eliminar | ✅ `u4-j4` |
| 5 | HU05 · Catálogo publicado | ✅ `u4-j5` |
| — | INV01 · Acceso por roles (login) | ✅ |

## Estructura

```
catalogo-pern/
├── backend/
│   ├── app.js                  # createApp(sql): middlewares, rutas y (en producción) React compilado
│   ├── server.js               # arranca la API con la conexión real
│   ├── config/db.js            # cliente de Neon envuelto por Drizzle ORM
│   ├── auth/                   # cookie de sesión (config) y middlewares requireAuth / requireRole
│   ├── routes/                 # verbos, URLs, permisos y validación
│   ├── controllers/            # lógica de productos y de sesión
│   ├── dtos/                   # DTO de producto y de login validados con Zod
│   ├── middlewares/validate.js # responde 400 si el cuerpo o el :id no son válidos
│   ├── db/schema.js            # modelos del ORM (Drizzle): products y users
│   ├── db/schema.sql           # mismas tablas en SQL (las crea npm run db:init)
│   ├── db/seed.sql             # 2 productos ficticios
│   ├── scripts/                # initDb.js (tablas + productos) y createUsers.js (usuarios)
│   └── tests/                  # Jest + Supertest
├── frontend/                   # React + Vite + Tailwind + DaisyUI + Zustand + Axios
├── postman/                    # colección para pruebas manuales
├── docs/                       # flujo de cada historia, investigación de login, despliegue y tarjetas
└── render.yaml                 # despliegue en Render (opcional)
```

## Requisitos

- Node.js 20 o superior
- Una cuenta gratuita en [Neon](https://neon.tech)

## Variables requeridas

Copia `.env.example` como `.env` en la raíz y llena los valores:

| Variable | Para qué | Ejemplo |
|----------|----------|---------|
| `PORT` | Puerto de la API en desarrollo | `3000` |
| `NODE_ENV` | `development` en tu equipo, `production` en Render | `development` |
| `DATABASE_URL` | Cadena de conexión de Neon | `postgresql://...neon.tech/neondb?sslmode=require` |
| `CLIENT_URL` | Origen permitido por CORS en desarrollo | `http://localhost:5173` |
| `JWT_SECRET` | Firma de las sesiones (mínimo 32 caracteres) | genera una con el comando de abajo |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Usuario administrador que crea `npm run db:users` | `admin@catalogo.test` |
| `VISITOR_EMAIL` / `VISITOR_PASSWORD` | Usuario visitante de práctica | `visitante@catalogo.test` |

Generar `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`.env` nunca se sube a Git (está en `.gitignore`).

## Preparación de PostgreSQL (Neon)

1. En Neon crea un proyecto y copia la **connection string** (Dashboard → Connect). Pégala en `DATABASE_URL`.
2. Crea las tablas, los 2 productos de ejemplo y los usuarios:
   ```bash
   npm install
   npm run db:init      # tablas products y users + 2 productos
   npm run db:users     # admin y visitante con contraseña cifrada (bcrypt)
   ```
3. Para probar el estado vacío: `npm run db:init -- --empty` (vuelve a cargar los productos con `npm run db:init`).

## Arranque en desarrollo

```bash
# Terminal 1 · API (raíz del proyecto)
npm run dev            # http://localhost:3000/api/products

# Terminal 2 · Frontend
cd frontend
npm install
npm run dev            # http://localhost:5173  (Vite reenvía /api a la API)
```

Entra con el usuario de `ADMIN_EMAIL` para ver los botones de agregar, editar y eliminar.

## Pruebas

```bash
npm test               # Jest + Supertest: 41 pruebas contra PostgreSQL en memoria (PGlite), sin Neon
```

Pruebas manuales: importa `postman/Catalogo_PERN_CRUD.postman_collection.json` en Postman, selecciona las carpetas **INV01, HU02, HU03 y HU04** y usa **Run**. INV01 comprueba 401/403 y deja abierta la sesión de administrador que usan las demás. Para probar la app publicada, cambia la variable `baseUrl` por la URL de Render.

## Despliegue (Render)

| Ajuste | Valor |
|--------|-------|
| Build Command | `npm run build` |
| Start Command | `npm start` |
| Variables | `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` |

En producción Express sirve React y la API desde la misma URL. Guía completa: [`docs/HU05_despliegue.md`](docs/HU05_despliegue.md)

## API

| Método | Ruta | Quién | Respuesta |
|--------|------|-------|-----------|
| GET | `/api/products` | Público | `200 { success, data: [...] }` |
| GET | `/api/products/:id` | Público | `200` · `404` si no existe · `400` si el id no es numérico |
| POST | `/api/products` | Admin | `201` · `400` datos inválidos · `401` sin sesión · `403` sin permiso |
| PUT | `/api/products/:id` | Admin | `200` · `400` · `401` · `403` · `404` |
| DELETE | `/api/products/:id` | Admin | `200` · `401` · `403` · `404` |
| POST | `/api/auth/login` | Público | `200` + cookie de sesión · `400` · `401` · `429` demasiados intentos |
| POST | `/api/auth/logout` | Público | `200` (borra la cookie) |
| GET | `/api/auth/me` | Con sesión | `200 { id, email, role }` · `401` |
| GET | `/api/health` | Público | `200 { status: "ok" }` |

Cuerpo de POST y PUT (DTO):

```json
{ "name": "Teclado mecánico", "price": 1599.90, "image": "https://ejemplo.com/teclado.jpg" }
```

`name` se valida tras quitar espacios, `price` debe ser numérico y positivo, `image` una URL http/https.

## Documentación

- Flujo de cada historia: [`HU01`](docs/HU01_flujo.md) · [`HU02`](docs/HU02_flujo.md) · [`HU03`](docs/HU03_flujo.md) · [`HU04`](docs/HU04_flujo.md)
- Acceso a datos con ORM: [`ORM`](docs/ORM_drizzle.md)
- Login, roles y matriz de permisos: [`INV01`](docs/INV01_login.md)
- Despliegue: [`HU05`](docs/HU05_despliegue.md)

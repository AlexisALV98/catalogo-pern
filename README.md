# Catálogo de productos PERN

Práctica guiada · Unidad 4 · Ingeniería de Software · TECNM Celaya

Aplicación para consultar, crear, editar y eliminar productos (nombre, precio e imagen por URL) con **PostgreSQL (Neon) + Express + React + Node**.

| Jornada | Historia | Estado |
|---------|----------|--------|
| 1 | HU01 · Consultar catálogo | ✅ `u4-j1` |
| 2 | HU02 · Dar de alta | ✅ `u4-j2` |
| 3 | HU03 · Editar | ✅ `u4-j3` |
| 4 | HU04 · Eliminar | ✅ `u4-j4` |
| 5 | HU05 · Catálogo publicado | Pendiente |

## Estructura

```
catalogo-pern/
├── backend/
│   ├── app.js                 # createApp(sql): middlewares + rutas
│   ├── server.js              # arranca la API con la conexión real
│   ├── config/db.js           # cliente de Neon
│   ├── routes/                # verbos, URLs y validación
│   ├── controllers/           # lógica de cada operación
│   ├── dtos/productDto.js     # DTO de entrada validado con Zod
│   ├── middlewares/validate.js# responde 400 si el cuerpo o el :id no son válidos
│   ├── db/schema.sql          # esquema de la tabla products
│   ├── db/seed.sql            # 2 productos ficticios
│   ├── scripts/initDb.js      # crea la tabla y carga datos
│   └── tests/                 # Jest + Supertest
├── frontend/                  # React + Vite + Tailwind + DaisyUI + Zustand + Axios
├── postman/                   # colección para pruebas manuales
└── docs/                      # explicación del flujo y tarjeta del tablero
```

## Requisitos

- Node.js 20 o superior
- Una cuenta gratuita en [Neon](https://neon.tech)

## Preparación de PostgreSQL (Neon)

1. En Neon crea un proyecto y copia la **connection string** (Dashboard → Connect).
2. En la raíz copia `.env.example` como `.env` y pega la cadena en `DATABASE_URL`.
3. Crea la tabla y carga los 2 productos de ejemplo:
   ```bash
   npm run db:init
   ```
   *(Alternativa: pega `backend/db/schema.sql` y luego `backend/db/seed.sql` en el SQL Editor de Neon.)*
4. Para probar el estado vacío: `npm run db:init -- --empty`

## Variables requeridas

| Archivo | Variable | Ejemplo |
|---------|----------|---------|
| `.env` | `PORT` | `3000` |
| `.env` | `DATABASE_URL` | `postgresql://...neon.tech/neondb?sslmode=require` |
| `.env` | `CLIENT_URL` | `http://localhost:5173` |
| `frontend/.env` (opcional) | `VITE_API_URL` | `http://localhost:3000` |

## Arranque

```bash
# Terminal 1 · API (raíz del proyecto)
npm install
npm run dev            # http://localhost:3000/api/products

# Terminal 2 · Frontend
cd frontend
npm install
npm run dev            # http://localhost:5173
```

## Pruebas

```bash
npm test               # Jest + Supertest (no necesita conexión a Neon)
```

Pruebas manuales: importa `postman/Catalogo_PERN_CRUD.postman_collection.json` en Postman. Para el CRUD selecciona las carpetas **HU02, HU03 y HU04** y usa **Run**: crean un producto, lo editan y lo eliminan, así que la tabla queda igual que al inicio.

## API

| Método | Ruta | Historia | Respuesta |
|--------|------|----------|-----------|
| GET | `/api/products` | HU01 | `200 { success, data: [...] }` |
| POST | `/api/products` | HU02 | `201` con el producto · `400` si los datos no son válidos |
| GET | `/api/products/:id` | HU03 | `200` · `404` si no existe · `400` si el id no es numérico |
| PUT | `/api/products/:id` | HU03 | `200` con el producto actualizado · `400` · `404` |
| DELETE | `/api/products/:id` | HU04 | `200` con el producto eliminado · `404` si ya no existe |

Cuerpo de POST y PUT (DTO):

```json
{ "name": "Teclado mecánico", "price": 1599.90, "image": "https://ejemplo.com/teclado.jpg" }
```

`name` se valida tras quitar espacios, `price` debe ser numérico y positivo, `image` una URL http/https.

Detalle de cada flujo: [`HU01`](docs/HU01_flujo.md) · [`HU02`](docs/HU02_flujo.md) · [`HU03`](docs/HU03_flujo.md) · [`HU04`](docs/HU04_flujo.md)

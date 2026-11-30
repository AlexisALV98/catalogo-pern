# HU05 · Usar el catálogo publicado — Guía de despliegue en Render

> Como integrante del equipo, quiero abrir el catálogo desde otra computadora para comprobar la entrega.

## Cómo queda publicada la app

```mermaid
flowchart LR
    B["Navegador<br/>(cualquier equipo)"] -- HTTPS --> R["Render · Web Service<br/>Node + Express"]
    R -- "/ , /login, /product/:id" --> D["frontend/dist<br/>(React compilado)"]
    R -- "/api/*" --> A["API REST<br/>auth + products"]
    A -- "SQL parametrizado (HTTPS)" --> N[("PostgreSQL en Neon")]
```

Una sola URL sirve React y la API. Por eso no hace falta configurar CORS en producción y la cookie de sesión funciona sin ajustes extra.

| Ajuste | Valor |
|--------|-------|
| Build Command | `npm run build` → instala dependencias del backend y del frontend y compila React con Vite |
| Start Command | `npm start` → `node backend/server.js` |
| Health check | `GET /api/health` → `{ "success": true, "status": "ok" }` |
| `NODE_ENV` | `production` → Express sirve `frontend/dist`, la cookie se marca `Secure` y se confía en el proxy HTTPS de Render |
| `DATABASE_URL` | La misma cadena de Neon que usas en tu `.env` |
| `JWT_SECRET` | Clave larga y aleatoria (Render puede generarla) |

## Paso a paso

1. **Prepara la base (una sola vez, desde tu computadora):**
   ```bash
   npm run db:init     # tabla products + 2 productos de ejemplo (y tabla users)
   npm run db:users    # crea admin y visitante con las credenciales de tu .env
   ```
2. Entra a **render.com** → **Sign up with GitHub**.
3. **New +** → **Web Service** → elige el repositorio **catalogo-pern** (rama `main`).
4. Llena:
   - **Name:** `catalogo-pern`
   - **Region:** Ohio (US East), la más cercana a la base de Neon
   - **Runtime:** Node
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. En **Environment Variables** agrega:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = tu cadena de Neon
   - `JWT_SECRET` = usa **Generate**, o pega una generada con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
6. **Create Web Service**. En **Logs** debe aparecer `API escuchando en http://localhost:10000` (Render asigna el puerto con `PORT`).
7. Abre la URL `https://catalogo-pern.onrender.com` (o la que te asigne Render).

*Alternativa:* **New + → Blueprint** usa el archivo `render.yaml` del repositorio con estos mismos ajustes.

## Comprobación (criterios de aceptación)

- [ ] La URL abre **en otro equipo** (por ejemplo, tu celular con datos móviles) y el catálogo carga los productos de PostgreSQL.
- [ ] Como visitante solo se puede consultar (sin botones de agregar, editar ni eliminar).
- [ ] Al iniciar sesión como **admin** se puede dar de alta, editar y eliminar, y los cambios persisten al recargar.
- [ ] `https://<tu-app>.onrender.com/api/health` responde `ok`.
- [ ] En Postman, cambia `baseUrl` por la URL de Render y corre **INV01, HU02, HU03 y HU04** → todo en verde.

## Notas del plan gratuito

- Si nadie entra durante 15 minutos el servicio se duerme y la siguiente visita tarda cerca de un minuto en despertar. **Abre la URL un par de minutos antes de la demo.**
- Cada `git push` a `main` vuelve a desplegar automáticamente.
- Si Render pide tarjeta en tu región, la alternativa es Railway: mismos comandos de build y start y mismas variables de entorno.

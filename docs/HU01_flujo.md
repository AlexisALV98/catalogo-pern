# HU01 · Consultar el catálogo — Explicación del flujo

> Como **visitante**, quiero ver los productos disponibles para conocer su nombre, precio e imagen.

## Recorrido de la operación (React → Express → PostgreSQL → React)

```mermaid
sequenceDiagram
    autonumber
    participant U as Visitante
    participant R as React (HomePage)
    participant Z as Zustand (useProductStore)
    participant A as Axios
    participant E as Express (ruta + controlador)
    participant N as PostgreSQL en Neon

    U->>R: Abre http://localhost:5173
    R->>Z: useEffect → fetchProducts()
    Z->>Z: loading = true
    Z->>A: api.get("/products")
    A->>E: GET http://localhost:3000/api/products
    Note over E: cors · helmet · morgan
    E->>N: SELECT id, name, price, image ... ORDER BY created_at DESC
    N-->>E: filas de la tabla products
    E-->>A: 200 { success: true, data: [...] }
    A-->>Z: response.data.data
    Z->>Z: products = data, loading = false
    Z-->>R: re-render
    R-->>U: Tarjetas de productos o "No hay productos todavía"
```

## Paso a paso

| # | Capa | Archivo | Qué pasa |
|---|------|---------|----------|
| 1 | React | `frontend/src/pages/HomePage.jsx` | Al montarse la página, `useEffect` llama a `fetchProducts()`. |
| 2 | Estado (Zustand) | `frontend/src/store/useProductStore.js` | Pone `loading = true` (se ve el spinner) y hace la petición con Axios. |
| 3 | Axios | `frontend/src/lib/api.js` | Envía `GET /api/products` a la URL base de la API (`http://localhost:3000` en desarrollo). |
| 4 | Middlewares | `backend/app.js` | **cors** permite que el origen de React (puerto 5173) lea la respuesta; **helmet** agrega encabezados de seguridad; **morgan** registra en consola `GET /api/products 200`. |
| 5 | Ruta | `backend/routes/productRoutes.js` | `router.get("/")` solo define verbo + URL y delega en el controlador. |
| 6 | Controlador | `backend/controllers/productController.js` | Ejecuta la consulta SQL con el cliente de Neon y arma la respuesta JSON. |
| 7 | Base de datos | `backend/config/db.js` + `backend/db/schema.sql` | `@neondatabase/serverless` manda la consulta a PostgreSQL en Neon; la tabla `products` aplica las restricciones (`NOT NULL`, `price > 0`). |
| 8 | Respuesta | — | Express responde **200** con `{ success: true, data: [...] }`. Si la base falla responde **500** con un mensaje genérico (no expone el error interno). |
| 9 | React | `HomePage.jsx` + `ProductCard.jsx` | Zustand guarda `products` y React vuelve a pintar: una tarjeta por producto con nombre, precio en MXN e imagen. |

## Contrato acordado del endpoint

```
GET /api/products
```

| Caso | Código | Cuerpo |
|------|--------|--------|
| Hay productos | `200` | `{ "success": true, "data": [ { "id", "name", "price", "image", "created_at" } ] }` |
| Tabla vacía | `200` | `{ "success": true, "data": [] }` → React muestra el **estado vacío** |
| Error de la base | `500` | `{ "success": false, "message": "Error interno del servidor" }` → React muestra una alerta |

El campo acordado para la lista es **`data`**: así React siempre lee `response.data.data`, haya o no productos.

## Los tres estados de la vista

- **Cargando:** spinner mientras llega la respuesta.
- **Con datos:** cuadrícula de tarjetas (`ProductCard`).
- **Vacío:** ícono + "No hay productos todavía" cuando `data` es `[]`.
- **Error:** alerta roja si la API no responde (por ejemplo, el backend está apagado).

## Por qué está separado así

- **Ruta y controlador separados:** las rutas quedan cortas y cada historia (HU02–HU04) solo agrega una línea en la ruta y una función en el controlador.
- **`createApp(sql)` recibe la conexión:** en producción se le pasa Neon; en las pruebas de Jest/Supertest se le pasa una base falsa, así las pruebas no dependen de internet.
- **Consulta parametrizada:** el cliente de Neon se usa como *tagged template* (`` sql`...` ``), que manda los valores como parámetros. En HU01 no hay valores del usuario, pero el mismo patrón protege a HU02–HU04 de inyección SQL.

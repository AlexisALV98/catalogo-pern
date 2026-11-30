# HU02 · Registrar un producto — Explicación del flujo

> Como **responsable del catálogo**, quiero registrar un producto para que aparezca en la lista.

## Recorrido de la operación

```mermaid
sequenceDiagram
    autonumber
    participant U as Responsable
    participant F as React (AddProductModal + ProductForm)
    participant Z as Zustand (addProduct)
    participant V as Express · validateBody(Zod)
    participant C as Controlador createProduct
    participant N as PostgreSQL en Neon

    U->>F: Llena nombre, precio e imagen y pulsa "Guardar producto"
    F->>Z: addProduct(form)
    Z->>V: POST /api/products { name, price:Number, image }
    alt Datos inválidos
        V-->>Z: 400 { success:false, errors:[{ field, message }] }
        Z-->>F: muestra el mensaje bajo cada campo (no se crea nada)
    else Datos válidos
        V->>C: req.body ya limpio (nombre sin espacios)
        C->>N: INSERT ... VALUES ($1, $2, $3) RETURNING *
        N-->>C: fila creada
        C-->>Z: 201 { success:true, data: producto }
        Z-->>F: agrega el producto al inicio de la lista, cierra el modal y muestra aviso
    end
```

## DTO de entrada (`backend/dtos/productDto.js`)

| Campo | Tipo | Regla (Zod) |
|-------|------|-------------|
| `name` | string | Se quitan espacios (`trim`) y después debe tener al menos 1 carácter; máximo 255 |
| `price` | number | Numérico y **positivo** (> 0); máximo 99,999,999.99 |
| `image` | string | URL válida `http` o `https`; máximo 500 caracteres |

El DTO define exactamente qué campos y tipos cruzan la interfaz HTTP. Cualquier otro campo que mande el cliente se descarta.

## Paso a paso

| # | Capa | Archivo | Qué pasa |
|---|------|---------|----------|
| 1 | React | `components/AddProductModal.jsx`, `components/ProductForm.jsx` | El formulario usa `noValidate`: la validación real la hace la API y la vista muestra sus mensajes. |
| 2 | Zustand | `store/useProductStore.js` → `addProduct` | Convierte el precio de texto a número y envía `POST /api/products` con Axios. |
| 3 | Ruta | `routes/productRoutes.js` | `router.post("/", validateBody(productInputSchema), createProduct)` |
| 4 | Validación | `middlewares/validate.js` | `safeParse` con Zod. Si falla responde **400** con la lista de errores por campo y **no llega al controlador**. |
| 5 | Controlador | `controllers/productController.js` → `createProduct` | Ejecuta `INSERT` **parametrizado** (los valores viajan como `$1, $2, $3`) y responde **201** con el producto creado. |
| 6 | Base | `products` | Las restricciones del esquema (`NOT NULL`, `CHECK price > 0`) son una segunda barrera. |

## Contrato

| Caso | Código | Cuerpo |
|------|--------|--------|
| Alta válida | `201` | `{ "success": true, "data": { id, name, price, image, created_at } }` |
| Precio negativo, cero, texto o ausente | `400` | `{ "success": false, "message": "Datos inválidos", "errors": [{ "field": "price", "message": "..." }] }` |
| Nombre vacío o solo espacios | `400` | error en `name` |
| URL de imagen inválida | `400` | error en `image` |
| JSON mal formado | `400` | `"El cuerpo de la petición no es un JSON válido"` |

## Pruebas automatizadas (`backend/tests/products.post.test.js`)

- Alta válida → 201 y aparece en la lista.
- El nombre se valida después de quitar espacios y se guarda limpio.
- Precio negativo / cero / texto / ausente → 400 y **no se crea registro** (ni siquiera se consulta la base).
- Nombre solo con espacios → 400. URL inválida → 400. JSON mal formado → 400.
- La consulta es parametrizada: un intento de inyección SQL viaja como valor, no dentro del texto SQL.

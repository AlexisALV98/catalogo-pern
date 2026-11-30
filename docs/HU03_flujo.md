# HU03 · Editar un producto — Explicación del flujo

> Como **responsable del catálogo**, quiero cambiar los datos de un producto para mantener la información vigente.

## Recorrido de la operación

```mermaid
sequenceDiagram
    autonumber
    participant U as Responsable
    participant P as React (ProductPage)
    participant Z as Zustand
    participant E as Express (validateId + validateBody)
    participant N as PostgreSQL en Neon

    U->>P: Pulsa "Editar" en una tarjeta → /product/:id
    P->>Z: fetchProduct(id)
    Z->>E: GET /api/products/:id
    E->>N: SELECT ... WHERE id = $1
    alt No existe
        E-->>P: 404 → "Producto no encontrado"
    else Existe
        E-->>Z: 200 { data: producto } → currentProduct (último dato confirmado)
    end
    U->>P: Cambia el formulario completo y pulsa "Guardar cambios"
    P->>Z: updateProduct(id, form)
    Z->>E: PUT /api/products/:id { name, price, image }
    alt Datos inválidos (400) o ID inexistente (404)
        E-->>Z: error
        Z-->>P: muestra el error; currentProduct y el catálogo NO cambian
    else Válido
        E->>N: UPDATE ... SET name=$1, price=$2, image=$3 WHERE id=$4 RETURNING *
        E-->>Z: 200 { data: producto actualizado }
        Z-->>P: actualiza currentProduct y el producto dentro del catálogo
    end
```

## Paso a paso

| # | Capa | Archivo | Qué pasa |
|---|------|---------|----------|
| 1 | React | `components/ProductCard.jsx` | El botón **Editar** navega a `/product/:id` (React Router). |
| 2 | React | `pages/ProductPage.jsx` | Carga el producto por ID. A la izquierda muestra el **último dato confirmado** por la API; a la derecha el formulario. |
| 3 | Zustand | `updateProduct` | Envía `PUT` con el formulario **completo**. Solo si la API responde 200 se actualizan `currentProduct` y la lista. |
| 4 | Validación | `validateId` + `validateBody` | `:id` debe ser entero positivo (si no → 400). El cuerpo usa el **mismo DTO** que el alta. |
| 5 | Controlador | `getProduct` / `updateProduct` | `UPDATE ... RETURNING`. Si no regresa fila, el ID no existe → **404**. |

## Por qué PUT y no PATCH

La historia pide *guardar el formulario completo*. PUT reemplaza el recurso entero, así que exige los tres campos; si falta uno responde 400.

## Contrato

| Caso | Código |
|------|--------|
| `GET /api/products/:id` existente | `200 { data: producto }` |
| `GET` o `PUT` con ID inexistente | `404 { message: "Producto no encontrado" }` |
| `:id` no numérico (`/api/products/abc`) | `400` |
| `PUT` válido | `200 { data: producto actualizado }` |
| `PUT` con datos inválidos o incompletos | `400` con errores por campo |

## Si falla la edición

La vista muestra *"… Se conservan los últimos datos guardados."*, marca el campo con error y la tarjeta **"Guardado en el catálogo"** sigue mostrando el valor anterior. El catálogo no se toca porque el store solo actualiza cuando la API confirma.

## Pruebas automatizadas (`backend/tests/products.put.test.js`)

- GET por ID existente → 200; inexistente → 404; no numérico → 400.
- PUT válido → 200 y el cambio persiste al volver a consultar.
- PUT a ID inexistente → 404 y no cambia nada.
- PUT con precio inválido → 400 y se conserva el último dato confirmado.
- PUT incompleto → 400.

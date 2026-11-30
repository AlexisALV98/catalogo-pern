# HU04 · Eliminar un producto — Explicación del flujo

> Como **responsable del catálogo**, quiero retirar un producto para que deje de aparecer.

## Recorrido de la operación

```mermaid
sequenceDiagram
    autonumber
    participant U as Responsable
    participant R as React (ProductCard + ConfirmDeleteModal)
    participant Z as Zustand (deleteProduct)
    participant E as Express (validateId)
    participant N as PostgreSQL en Neon

    U->>R: Pulsa "Eliminar"
    R-->>U: Modal "¿Eliminar producto?"
    alt Cancelar
        U->>R: Cancelar → se cierra el modal, NO hay petición, el producto se conserva
    else Confirmar
        U->>R: "Sí, eliminar"
        R->>Z: deleteProduct(id)
        Z->>E: DELETE /api/products/:id
        E->>N: DELETE FROM products WHERE id = $1 RETURNING *
        alt Existía
            E-->>Z: 200 { data: producto eliminado }
            Z-->>R: lo retira de la lista
        else Ya no existía
            E-->>Z: 404 → aviso "El producto ya no existía"
        end
    end
```

## Paso a paso

| # | Capa | Archivo | Qué pasa |
|---|------|---------|----------|
| 1 | React | `components/ConfirmDeleteModal.jsx` | Pide confirmación. **Cancelar no hace ninguna petición.** |
| 2 | React | `pages/HomePage.jsx` / `pages/ProductPage.jsx` | Solo después de confirmar se llama a `deleteProduct`. Desde la pantalla de producto, al borrar regresa al catálogo. |
| 3 | Zustand | `deleteProduct` | Envía `DELETE`. Con 200 retira el producto de la lista; con 404 también lo retira (ya no existía). |
| 4 | Controlador | `deleteProduct` | `DELETE ... RETURNING`. Si no regresa fila → **404**. |

## Contrato

| Caso | Código |
|------|--------|
| Baja de un ID existente | `200 { data: producto eliminado }` |
| ID que ya no existe | `404 { message: "Producto no encontrado" }` |
| `:id` no numérico | `400` |

## Pruebas automatizadas (`backend/tests/products.delete.test.js`)

- Confirmar baja → 200 y el producto deja de aparecer en la lista.
- Borrar dos veces el mismo ID → la segunda responde **404**.
- ID no numérico → 400.

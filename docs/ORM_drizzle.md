# Acceso a datos con ORM · Drizzle

El backend usa **Drizzle ORM** sobre el driver serverless de Neon (`@neondatabase/serverless`). Las tablas se describen como objetos de JavaScript y las consultas se escriben con funciones (`select`, `insert`, `update`, `delete`) en lugar de SQL a mano.

## Por qué Drizzle

| Criterio | Drizzle |
|----------|---------|
| Compatible con Neon | Tiene adaptador oficial `drizzle-orm/neon-http`: reutiliza el mismo driver que pide la práctica. |
| Seguridad | Genera **consultas parametrizadas** (`$1, $2…`): un intento de inyección SQL se guarda como texto. |
| Ligero | No necesita generar código ni binarios: funciona igual en local y en Render. |
| Cercano al SQL | Cada función se lee casi como la sentencia SQL que produce, útil para aprender. |

## Las piezas

| Archivo | Qué hace |
|---------|----------|
| `backend/db/schema.js` | **Modelos** `products` y `users` (columnas, tipos, `NOT NULL`, `UNIQUE`, `CHECK`). |
| `backend/config/db.js` | Crea el cliente de Neon y lo envuelve con `drizzle(client, { schema })` → exporta `db`. |
| `backend/controllers/productController.js` | CRUD de productos con el ORM. |
| `backend/controllers/authController.js` | Busca al usuario por correo con el ORM para el login. |
| `backend/scripts/createUsers.js` | Crea o actualiza usuarios con `insert(...).onConflictDoUpdate(...)`. |
| `backend/db/schema.sql` | Las mismas tablas en SQL; `npm run db:init` las crea en Neon. |

## Antes y después

| Operación | SQL directo (antes) | Drizzle ORM (ahora) |
|-----------|---------------------|---------------------|
| Listar | `` sql`SELECT ... FROM products ORDER BY created_at DESC` `` | `db.select(columns).from(products).orderBy(desc(products.createdAt))` |
| Uno por id | `` sql`SELECT ... WHERE id = ${id}` `` | `db.select(columns).from(products).where(eq(products.id, id))` |
| Alta | `` sql`INSERT INTO products ... VALUES (${name}, ${price}, ${image})` `` | `db.insert(products).values({ name, price, image }).returning(columns)` |
| Edición | `` sql`UPDATE products SET ... WHERE id = ${id}` `` | `db.update(products).set({ name, price, image }).where(eq(products.id, id))` |
| Baja | `` sql`DELETE FROM products WHERE id = ${id}` `` | `db.delete(products).where(eq(products.id, id)).returning(columns)` |
| Login | `` sql`SELECT ... FROM users WHERE email = ${email}` `` | `db.select(...).from(users).where(eq(users.email, email))` |

`.returning(columns)` devuelve la fila creada, editada o eliminada; si no regresa nada, el id no existía y la API responde **404**.

## Flujo de una consulta

```
Controlador → db.insert(products).values({...})   (Drizzle ORM)
           → INSERT INTO "products" ("name","price","image") VALUES ($1,$2,$3) RETURNING ...
           → @neondatabase/serverless (HTTPS) → PostgreSQL en Neon
```

## Pruebas

`backend/tests/helpers/testDb.js` levanta **PGlite**, un PostgreSQL real que corre en memoria, aplica `schema.sql` y le pasa a la app una instancia de Drizzle. Así las 41 pruebas usan el mismo ORM y las mismas reglas de la base que en producción, sin internet ni Neon. `createApp(db)` recibe la instancia del ORM por inyección de dependencias: en `server.js` es Neon y en las pruebas, PGlite.

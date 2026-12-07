import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import bcrypt from "bcryptjs";
import * as schema from "../../db/schema.js";

// Base de datos PostgreSQL real que corre en memoria (PGlite), sin internet ni Neon.
// Usa el mismo esquema SQL del proyecto y Drizzle ORM igual que la app.
const schemaSql = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../db/schema.sql"), "utf8");

export const sampleProducts = () => [
  { name: "Audífonos inalámbricos", price: "899.00", image: "https://example.com/audifonos.jpg" }, //  id 1
  { name: "Reloj minimalista", price: "1249.50", image: "https://example.com/reloj.jpg" }, //        id 2
];

export const sampleUsers = () => [
  { email: "admin@catalogo.test", passwordHash: bcrypt.hashSync("Admin-Catalogo-2026", 4), role: "admin" }, //   id 1
  { email: "visitante@catalogo.test", passwordHash: bcrypt.hashSync("Visitante-2026", 4), role: "visitante" }, // id 2
];

export const createTestDb = async () => {
  const client = new PGlite();
  await client.exec(schemaSql);
  const db = drizzle(client, { schema });

  return {
    db,
    // Deja la base limpia y con los datos indicados; los ids empiezan en 1
    reset: async ({ products = [], users = [] } = {}) => {
      await client.exec("TRUNCATE products, users RESTART IDENTITY");
      if (products.length) await db.insert(schema.products).values(products);
      if (users.length) await db.insert(schema.users).values(users);
    },
    // Consultas directas para comprobar el estado de la base en las pruebas
    rows: async () => (await client.query("SELECT id, name, price FROM products ORDER BY id")).rows,
    close: () => client.close(),
  };
};

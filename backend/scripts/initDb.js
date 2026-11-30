// Crea la tabla y carga los dos productos de ejemplo en Neon.
// Uso: npm run db:init            -> esquema + datos de ejemplo
//      npm run db:init -- --empty -> solo esquema y tabla vacía (para probar el estado vacío)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { sql } from "../config/db.js";

const here = dirname(fileURLToPath(import.meta.url));
const read = (file) => readFileSync(join(here, "..", "db", file), "utf8");

// El driver HTTP de Neon ejecuta una sentencia por llamada, así que se separan por ";"
const statements = (text) =>
  text
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

const empty = process.argv.includes("--empty");

try {
  for (const stmt of statements(read("schema.sql"))) await sql.query(stmt);
  await sql.query("TRUNCATE products RESTART IDENTITY");
  if (!empty) for (const stmt of statements(read("seed.sql"))) await sql.query(stmt);

  const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM products`;
  console.log(`Base lista: ${count} producto(s) en la tabla products`);
} catch (error) {
  console.error("No se pudo preparar la base:", error.message);
  process.exit(1);
}

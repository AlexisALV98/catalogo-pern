import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config();

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  console.error("Falta DATABASE_URL en el archivo .env (revisa .env.example)");
  process.exit(1);
}

// Cliente SQL de Neon: se usa como tagged template -> sql`SELECT ...`
// Los valores interpolados se envían como parámetros ($1, $2...), no como texto,
// así que las consultas quedan parametrizadas y protegidas contra inyección SQL.
export const sql = neon(DATABASE_URL);

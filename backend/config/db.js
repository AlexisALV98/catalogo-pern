import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import dotenv from "dotenv";
import * as schema from "../db/schema.js";

dotenv.config({ quiet: true });

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  console.error("Falta DATABASE_URL en el archivo .env (revisa .env.example)");
  process.exit(1);
}

// Cliente de Neon (conexión por HTTPS) envuelto por Drizzle ORM.
// Drizzle genera consultas parametrizadas ($1, $2...): los valores nunca se pegan al texto SQL.
export const client = neon(DATABASE_URL);
export const db = drizzle(client, { schema });

// Se conserva el cliente SQL directo para los scripts que ejecutan archivos .sql
export const sql = client;

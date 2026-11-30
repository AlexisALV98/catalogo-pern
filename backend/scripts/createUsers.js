// Crea (o actualiza) los usuarios de práctica con su contraseña cifrada con bcrypt.
// Uso: npm run db:users   (lee ADMIN_EMAIL, ADMIN_PASSWORD, VISITOR_EMAIL y VISITOR_PASSWORD del .env)
import bcrypt from "bcryptjs";
import { sql } from "../config/db.js";

const users = [
  { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: "admin" },
  { email: process.env.VISITOR_EMAIL, password: process.env.VISITOR_PASSWORD, role: "visitante" },
];

try {
  await sql.query(`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'visitante')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  for (const { email, password, role } of users) {
    if (!email || !password) {
      console.log(`Se omite el usuario ${role}: faltan sus variables en .env`);
      continue;
    }
    if (password.length < 8) throw new Error(`La contraseña de ${role} debe tener al menos 8 caracteres`);
    const hash = await bcrypt.hash(password, 10);
    await sql`
      INSERT INTO users (email, password_hash, role)
      VALUES (${email.trim().toLowerCase()}, ${hash}, ${role})
      ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role
    `;
    console.log(`Usuario listo: ${email} (${role})`);
  }
} catch (error) {
  console.error("No se pudieron crear los usuarios:", error.message);
  process.exit(1);
}

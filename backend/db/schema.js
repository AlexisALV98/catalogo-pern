import { pgTable, serial, varchar, numeric, timestamp, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Modelos del ORM (Drizzle). Describen las mismas tablas que backend/db/schema.sql,
// así el código trabaja con objetos de JavaScript en vez de escribir SQL a mano.

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    image: varchar("image", { length: 500 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [check("products_price_check", sql`${t.price} > 0`)]
);

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: varchar("role", { length: 20 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [check("users_role_check", sql`${t.role} IN ('admin', 'visitante')`)]
);

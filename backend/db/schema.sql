-- =========================================================
-- Catálogo PERN · Unidad 4 · Esquema de la base de datos
-- Ejecutar en el SQL Editor de Neon (o con: npm run db:init)
-- =========================================================

CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL CHECK (char_length(trim(name)) > 0),
  price       DECIMAL(10,2) NOT NULL CHECK (price > 0),
  image       VARCHAR(500)  NOT NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- INV01 · Usuarios para el inicio de sesión
-- Nunca se guarda la contraseña: solo su hash con bcrypt.
CREATE TABLE IF NOT EXISTS users (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(255) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  role           VARCHAR(20)  NOT NULL CHECK (role IN ('admin', 'visitante')),
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

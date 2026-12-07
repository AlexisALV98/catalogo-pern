import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { createProductRoutes } from "./routes/productRoutes.js";
import { createAuthRoutes } from "./routes/authRoutes.js";

// Crea la app de Express. Recibe la instancia de Drizzle ORM para poder usar
// Neon (server.js) o una base PostgreSQL en memoria (pruebas con Jest/Supertest).
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../frontend/dist");
const isProduction = () => process.env.NODE_ENV === "production";

export const createApp = (db) => {
  const app = express();

  // HU05 · En Render la app corre detrás de un proxy HTTPS: se confía en él para
  // conocer la IP real (límite de intentos) y marcar la cookie como segura.
  if (isProduction()) app.set("trust proxy", 1);

  app.use(express.json());
  app.use(cookieParser()); // lee la cookie de sesión
  // credentials: true permite que el navegador envíe la cookie cuando React corre en otro origen
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
  // Encabezados HTTP de seguridad. La política de contenido permite imágenes por URL https (las de los productos).
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: { "img-src": ["'self'", "data:", "https:"] },
      },
    })
  );
  if (process.env.NODE_ENV !== "test") app.use(morgan("dev")); // método, ruta y código HTTP

  app.use("/api/auth", createAuthRoutes(db)); //       INV01 · login, logout, sesión actual
  app.use("/api/products", createProductRoutes(db));

  app.get("/api/health", (req, res) => res.status(200).json({ success: true, status: "ok" }));

  // HU05 · En producción Express también entrega la versión compilada de React (misma URL que la API)
  if (isProduction()) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(distDir, "index.html")));
  }

  // Rutas que no existen
  app.use((req, res) => res.status(404).json({ success: false, message: "Ruta no encontrada" }));

  // JSON mal formado u otros errores no controlados
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ success: false, message: "El cuerpo de la petición no es un JSON válido" });
    }
    console.error("Error no controlado:", err.message);
    res.status(500).json({ success: false, message: "Error interno del servidor" });
  });

  return app;
};

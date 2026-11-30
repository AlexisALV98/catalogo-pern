import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { createProductRoutes } from "./routes/productRoutes.js";
import { createAuthRoutes } from "./routes/authRoutes.js";

// Crea la app de Express. Recibe el cliente SQL para poder usar
// la base real (server.js) o una falsa (pruebas con Jest/Supertest).
export const createApp = (sql) => {
  const app = express();

  app.use(express.json());
  app.use(cookieParser()); // lee la cookie de sesión
  // credentials: true permite que el navegador envíe la cookie cuando React corre en otro origen
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
  app.use(helmet()); // encabezados HTTP de seguridad
  if (process.env.NODE_ENV !== "test") app.use(morgan("dev")); // método, ruta y código HTTP

  app.use("/api/auth", createAuthRoutes(sql)); //       INV01 · login, logout, sesión actual
  app.use("/api/products", createProductRoutes(sql));

  app.get("/api/health", (req, res) => res.status(200).json({ success: true, status: "ok" }));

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

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createProductRoutes } from "./routes/productRoutes.js";

// Crea la app de Express. Recibe el cliente SQL para poder usar
// la base real (server.js) o una falsa (pruebas con Jest/Supertest).
export const createApp = (sql) => {
  const app = express();

  app.use(express.json());
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
  app.use(helmet()); // encabezados HTTP de seguridad
  if (process.env.NODE_ENV !== "test") app.use(morgan("dev")); // método, ruta y código HTTP

  app.use("/api/products", createProductRoutes(sql));

  app.get("/api/health", (req, res) => res.status(200).json({ success: true, status: "ok" }));

  // Rutas que no existen
  app.use((req, res) => res.status(404).json({ success: false, message: "Ruta no encontrada" }));

  return app;
};

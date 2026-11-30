import express from "express";
import { createProductController } from "../controllers/productController.js";

// La ruta solo define el verbo y la URL; la lógica vive en el controlador.
export const createProductRoutes = (sql) => {
  const router = express.Router();
  const controller = createProductController(sql);

  router.get("/", controller.getProducts); // HU01 - Consultar catálogo
  // router.post("/", ...)       -> HU02
  // router.get("/:id", ...)     -> HU03
  // router.put("/:id", ...)     -> HU03
  // router.delete("/:id", ...)  -> HU04

  return router;
};

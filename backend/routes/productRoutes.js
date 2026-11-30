import express from "express";
import { createProductController } from "../controllers/productController.js";
import { productInputSchema } from "../dtos/productDto.js";
import { validateBody, validateId } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../auth/middleware.js";

// La ruta define verbo + URL + quién puede usarla + validación; la lógica vive en el controlador.
// Matriz de permisos (INV01): el visitante solo consulta; el administrador crea, edita y elimina.
export const createProductRoutes = (sql) => {
  const router = express.Router();
  const controller = createProductController(sql);
  const onlyAdmin = [requireAuth, requireRole("admin")];

  router.get("/", controller.getProducts); //                                                   HU01 · público
  router.get("/:id", validateId, controller.getProduct); //                                     HU03 · público
  router.post("/", ...onlyAdmin, validateBody(productInputSchema), controller.createProduct); // HU02 · admin
  router.put("/:id", ...onlyAdmin, validateId, validateBody(productInputSchema), controller.updateProduct); // HU03 · admin
  router.delete("/:id", ...onlyAdmin, validateId, controller.deleteProduct); //                 HU04 · admin

  return router;
};

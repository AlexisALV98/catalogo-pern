import express from "express";
import { createProductController } from "../controllers/productController.js";
import { productInputSchema } from "../dtos/productDto.js";
import { validateBody, validateId } from "../middlewares/validate.js";

// La ruta solo define verbo + URL + validación; la lógica vive en el controlador.
export const createProductRoutes = (sql) => {
  const router = express.Router();
  const controller = createProductController(sql);

  router.get("/", controller.getProducts); //                                          HU01
  router.post("/", validateBody(productInputSchema), controller.createProduct); //     HU02
  router.get("/:id", validateId, controller.getProduct); //                            HU03
  router.put("/:id", validateId, validateBody(productInputSchema), controller.updateProduct); // HU03
  router.delete("/:id", validateId, controller.deleteProduct); //                      HU04

  return router;
};

import express from "express";
import { createProductController } from "../controllers/productController.js";
import { productInputSchema } from "../dtos/productDto.js";
import { validateBody } from "../middlewares/validate.js";

// La ruta solo define verbo + URL + validación; la lógica vive en el controlador.
export const createProductRoutes = (sql) => {
  const router = express.Router();
  const controller = createProductController(sql);

  router.get("/", controller.getProducts); //                                          HU01
  router.post("/", validateBody(productInputSchema), controller.createProduct); //     HU02

  return router;
};

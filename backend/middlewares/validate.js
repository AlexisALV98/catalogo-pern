import { productIdSchema } from "../dtos/productDto.js";

const toErrors = (issues) =>
  issues.map((issue) => ({ field: issue.path.join(".") || "body", message: issue.message }));

// Valida req.body con un esquema de Zod. Si falla responde 400 y no llega al controlador.
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Datos inválidos",
      errors: toErrors(result.error.issues),
    });
  }
  req.body = result.data; // datos ya limpios (nombre sin espacios, etc.)
  next();
};

// Valida el parámetro :id
export const validateId = (req, res, next) => {
  const result = productIdSchema.safeParse(req.params.id);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Id inválido",
      errors: toErrors(result.error.issues).map((e) => ({ ...e, field: "id" })),
    });
  }
  req.productId = result.data;
  next();
};

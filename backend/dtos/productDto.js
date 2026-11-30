import { z } from "zod";

// DTO de entrada: define qué campos y tipos cruzan la interfaz HTTP
// para dar de alta (POST) o guardar el formulario completo (PUT).
export const productInputSchema = z.object({
  name: z
    .string({ error: "El nombre es obligatorio y debe ser texto" })
    .trim() // se valida después de quitar espacios
    .min(1, "El nombre no puede estar vacío")
    .max(255, "El nombre no puede pasar de 255 caracteres"),
  price: z
    .number({ error: "El precio debe ser un número" })
    .positive("El precio debe ser mayor que 0")
    .max(99999999.99, "El precio es demasiado grande"),
  image: z
    .string({ error: "La imagen es obligatoria y debe ser una URL" })
    .trim()
    .pipe(z.url({ protocol: /^https?$/, error: "La imagen debe ser una URL válida (http o https)" }))
    .pipe(z.string().max(500, "La URL de la imagen no puede pasar de 500 caracteres")),
});

// El :id de la ruta debe ser un entero positivo
export const productIdSchema = z.coerce
  .number({ error: "El id debe ser numérico" })
  .int("El id debe ser un número entero")
  .positive("El id debe ser mayor que 0");

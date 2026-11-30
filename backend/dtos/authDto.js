import { z } from "zod";

// DTO de inicio de sesión
export const loginSchema = z.object({
  email: z
    .string({ error: "El correo es obligatorio" })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Escribe un correo válido" })),
  password: z
    .string({ error: "La contraseña es obligatoria" })
    .min(1, "La contraseña es obligatoria")
    .max(200, "La contraseña es demasiado larga"),
});

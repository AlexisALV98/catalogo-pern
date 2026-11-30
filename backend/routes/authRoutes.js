import express from "express";
import rateLimit from "express-rate-limit";
import { createAuthController } from "../controllers/authController.js";
import { loginSchema } from "../dtos/authDto.js";
import { validateBody } from "../middlewares/validate.js";
import { requireAuth } from "../auth/middleware.js";

export const createAuthRoutes = (sql) => {
  const router = express.Router();
  const controller = createAuthController(sql);

  // Límite de intentos para frenar ataques de fuerza bruta (OWASP)
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." },
  });

  router.post("/login", loginLimiter, validateBody(loginSchema), controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", requireAuth, controller.me);

  return router;
};

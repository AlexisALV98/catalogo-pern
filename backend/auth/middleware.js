import jwt from "jsonwebtoken";
import { COOKIE_NAME, getJwtSecret } from "./config.js";

// 1) ¿Quién eres? Comprueba la identidad leyendo y verificando el token de la cookie.
//    Sin sesión o con un token alterado/vencido -> 401 Unauthorized.
export const requireAuth = (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ success: false, message: "Inicia sesión para continuar" });
  }
  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.user = { id: Number(payload.sub), email: payload.email, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ success: false, message: "La sesión no es válida o expiró" });
  }
};

// 2) ¿Qué puedes hacer? Comprueba el rol. Autenticado pero sin permiso -> 403 Forbidden.
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "No tienes permiso para esta acción" });
  }
  next();
};

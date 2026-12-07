import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { users } from "../db/schema.js";
import { COOKIE_NAME, SESSION_HOURS, cookieOptions, getJwtSecret } from "../auth/config.js";

// Hash de relleno: si el correo no existe igual se compara una contraseña,
// así la respuesta tarda lo mismo y no revela qué correos están registrados.
const DUMMY_HASH = "$2b$10$6WxySxX1ytQcOeElCBL3P.OzEFUcR.oRzUMO9ogYGc1wPfx.lNh26";

// Mensaje genérico (OWASP): no decir si falló el correo o la contraseña
const INVALID = { success: false, message: "Correo o contraseña incorrectos" };

export const createAuthController = (db) => ({
  // POST /api/auth/login
  login: async (req, res) => {
    const { email, password } = req.body;
    try {
      // Drizzle ORM: SELECT ... FROM users WHERE email = $1
      const [user] = await db
        .select({ id: users.id, email: users.email, password_hash: users.passwordHash, role: users.role })
        .from(users)
        .where(eq(users.email, email));
      const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
      if (!user || !ok) return res.status(401).json(INVALID);

      const token = jwt.sign({ email: user.email, role: user.role }, getJwtSecret(), {
        subject: String(user.id),
        expiresIn: `${SESSION_HOURS}h`,
      });
      res.cookie(COOKIE_NAME, token, cookieOptions());
      res.status(200).json({ success: true, data: { id: user.id, email: user.email, role: user.role } });
    } catch (error) {
      console.error("Error en login:", error.message);
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  },

  // POST /api/auth/logout
  logout: (req, res) => {
    const { maxAge, ...options } = cookieOptions(); // eslint-disable-line no-unused-vars
    res.clearCookie(COOKIE_NAME, options);
    res.status(200).json({ success: true, message: "Sesión cerrada" });
  },

  // GET /api/auth/me  (requireAuth ya validó el token)
  me: (req, res) => {
    res.status(200).json({ success: true, data: req.user });
  },
});

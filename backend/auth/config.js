// Configuración de la sesión (INV01)
export const COOKIE_NAME = "session";
export const SESSION_HOURS = 8;

// La firma del token usa JWT_SECRET. Sin ella la API no puede emitir ni verificar sesiones.
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET falta o es muy corto (mínimo 32 caracteres). Revisa .env.example");
  }
  return secret;
};

// Cookie httpOnly: JavaScript del navegador no puede leerla (protege contra robo por XSS).
// secure: solo viaja por HTTPS en producción. sameSite=lax: no se envía en peticiones de otros sitios (CSRF).
export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: SESSION_HOURS * 60 * 60 * 1000,
  path: "/",
});

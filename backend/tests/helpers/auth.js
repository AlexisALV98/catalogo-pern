import jwt from "jsonwebtoken";

// Clave solo para pruebas
process.env.JWT_SECRET = "clave-de-pruebas-que-tiene-mas-de-32-caracteres";

// Cookie de sesión firmada como la emitiría el login
export const sessionCookie = (role = "admin", id = 1, options = {}) => {
  const token = jwt.sign({ email: `${role}@catalogo.test`, role }, process.env.JWT_SECRET, {
    subject: String(id),
    expiresIn: "1h",
    ...options,
  });
  return `session=${token}`;
};

export const adminCookie = () => sessionCookie("admin", 1);
export const visitorCookie = () => sessionCookie("visitante", 2);

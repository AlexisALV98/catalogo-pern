import axios from "axios";

// Misma URL para React y la API (proxy de Vite en desarrollo, Express en producción).
// withCredentials: envía la cookie de sesión en cada petición.
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? ""}/api`,
  timeout: 15000,
  withCredentials: true,
});

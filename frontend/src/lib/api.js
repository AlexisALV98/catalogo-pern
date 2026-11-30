import axios from "axios";

// En desarrollo la API corre en otro origen (puerto 3000); en producción (HU05)
// se puede servir desde el mismo origen o configurar VITE_API_URL.
const BASE_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.MODE === "development" ? "http://localhost:3000" : "");

export const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 10000,
});

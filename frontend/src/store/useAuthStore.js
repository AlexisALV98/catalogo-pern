import { create } from "zustand";
import { api } from "../lib/api";

// INV01 · Estado de la sesión compartido por toda la app
export const useAuthStore = create((set) => ({
  user: null, // { id, email, role } o null si es visitante sin sesión
  checking: true, // mientras se consulta /auth/me al abrir la app

  // ¿Hay una sesión activa? (la cookie httpOnly la envía el navegador solo)
  fetchMe: async () => {
    try {
      const res = await api.get("/auth/me");
      set({ user: res.data.data });
    } catch {
      set({ user: null });
    } finally {
      set({ checking: false });
    }
  },

  login: async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      set({ user: res.data.data });
      return { ok: true, user: res.data.data };
    } catch (err) {
      const message = !err.response
        ? "No se pudo conectar con la API"
        : err.response.data?.message ?? "No se pudo iniciar sesión";
      return { ok: false, message };
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      set({ user: null });
    }
  },
}));

// Atajo para la matriz de permisos en la vista
export const useIsAdmin = () => useAuthStore((s) => s.user?.role === "admin");

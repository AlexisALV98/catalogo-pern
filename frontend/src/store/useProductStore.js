import { create } from "zustand";
import { api } from "../lib/api";

// Estado global del catálogo compartido entre componentes (Zustand)
export const useProductStore = create((set) => ({
  products: [],
  loading: false,
  error: null,

  // HU01 · Consultar catálogo -> GET /api/products
  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get("/products");
      set({ products: response.data.data, error: null });
    } catch (err) {
      const message =
        err.response?.data?.message ??
        (err.request ? "No se pudo conectar con la API. ¿Está corriendo el backend?" : "Ocurrió un error inesperado");
      set({ products: [], error: message });
    } finally {
      set({ loading: false });
    }
  },
}));

import { create } from "zustand";
import { api } from "../lib/api";

// Convierte un error de Axios en { message, fieldErrors } para mostrarlo en la vista
const parseError = (err) => {
  if (!err.response) {
    return { message: "No se pudo conectar con la API. ¿Está corriendo el backend?", fieldErrors: {}, status: 0 };
  }
  const { data, status } = err.response;
  const fieldErrors = {};
  for (const e of data?.errors ?? []) fieldErrors[e.field] ??= e.message;
  return { message: data?.message ?? "Ocurrió un error inesperado", fieldErrors, status };
};

// El formulario trabaja con texto; la API espera price como número
const toPayload = ({ name, price, image }) => ({
  name,
  price: price === "" ? undefined : Number(price),
  image,
});

// Estado global del catálogo compartido entre componentes (Zustand)
export const useProductStore = create((set, get) => ({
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
      set({ products: [], error: parseError(err).message });
    } finally {
      set({ loading: false });
    }
  },

  // HU02 · Dar de alta -> POST /api/products
  addProduct: async (form) => {
    try {
      const response = await api.post("/products", toPayload(form));
      const created = response.data.data;
      set({ products: [created, ...get().products] });
      return { ok: true, product: created };
    } catch (err) {
      return { ok: false, ...parseError(err) };
    }
  },

}));

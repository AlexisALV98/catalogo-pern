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
  // 401 sin sesión · 403 sin permiso: la API decide, la vista solo informa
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

  currentProduct: null, // último dato confirmado del producto que se edita
  productLoading: false,
  productError: null,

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

  // HU03 · Cargar producto -> GET /api/products/:id
  fetchProduct: async (id) => {
    set({ productLoading: true, productError: null, currentProduct: null });
    try {
      const response = await api.get(`/products/${id}`);
      set({ currentProduct: response.data.data });
    } catch (err) {
      set({ productError: parseError(err) });
    } finally {
      set({ productLoading: false });
    }
  },

  // HU03 · Editar -> PUT /api/products/:id
  // Solo si la API confirma (200) se actualiza el catálogo; si falla se conserva el último dato confirmado.
  updateProduct: async (id, form) => {
    try {
      const response = await api.put(`/products/${id}`, toPayload(form));
      const updated = response.data.data;
      set({
        currentProduct: updated,
        products: get().products.map((p) => (p.id === updated.id ? updated : p)),
      });
      return { ok: true, product: updated };
    } catch (err) {
      return { ok: false, ...parseError(err) };
    }
  },

  // HU04 · Eliminar -> DELETE /api/products/:id
  deleteProduct: async (id) => {
    try {
      await api.delete(`/products/${id}`);
      set({ products: get().products.filter((p) => p.id !== Number(id)) });
      return { ok: true };
    } catch (err) {
      const parsed = parseError(err);
      // Si ya no existía (404), también se retira de la vista
      if (parsed.status === 404) set({ products: get().products.filter((p) => p.id !== Number(id)) });
      return { ok: false, ...parsed };
    }
  },
}));

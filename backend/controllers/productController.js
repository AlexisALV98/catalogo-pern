import { desc, eq } from "drizzle-orm";
import { products } from "../db/schema.js";

// Controlador de productos con Drizzle ORM.
// Recibe la instancia "db" por inyección: en la app es Neon y en las pruebas una base en memoria.

// Columnas que se devuelven al cliente (mismos nombres que antes: created_at)
const columns = {
  id: products.id,
  name: products.name,
  price: products.price,
  image: products.image,
  created_at: products.createdAt,
};

const serverError = (res, where, error) => {
  console.error(`Error en ${where}:`, error.message);
  res.status(500).json({ success: false, message: "Error interno del servidor" });
};

const notFound = (res) => res.status(404).json({ success: false, message: "Producto no encontrado" });

export const createProductController = (db) => ({
  // HU01 · GET /api/products
  getProducts: async (req, res) => {
    try {
      const rows = await db.select(columns).from(products).orderBy(desc(products.createdAt), desc(products.id));
      // Contrato: la lista siempre viaja en "data". Tabla vacía -> 200 con data: []
      res.status(200).json({ success: true, data: rows });
    } catch (error) {
      serverError(res, "getProducts", error);
    }
  },

  // HU03 · GET /api/products/:id
  getProduct: async (req, res) => {
    try {
      const [product] = await db.select(columns).from(products).where(eq(products.id, req.productId));
      if (!product) return notFound(res);
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "getProduct", error);
    }
  },

  // HU02 · POST /api/products  (req.body ya viene validado por Zod)
  createProduct: async (req, res) => {
    const { name, price, image } = req.body;
    try {
      const [product] = await db
        .insert(products)
        .values({ name, price: String(price), image })
        .returning(columns);
      res.status(201).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "createProduct", error);
    }
  },

  // HU03 · PUT /api/products/:id  (formulario completo)
  updateProduct: async (req, res) => {
    const { name, price, image } = req.body;
    try {
      const [product] = await db
        .update(products)
        .set({ name, price: String(price), image })
        .where(eq(products.id, req.productId))
        .returning(columns);
      if (!product) return notFound(res);
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "updateProduct", error);
    }
  },

  // HU04 · DELETE /api/products/:id
  deleteProduct: async (req, res) => {
    try {
      const [product] = await db.delete(products).where(eq(products.id, req.productId)).returning(columns);
      if (!product) return notFound(res);
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "deleteProduct", error);
    }
  },
});

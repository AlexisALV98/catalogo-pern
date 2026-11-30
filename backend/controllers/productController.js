// Controlador de productos.
// Recibe el cliente SQL por inyección para poder probarlo sin una base real.
// Todas las consultas usan el tagged template de Neon: los valores viajan como
// parámetros ($1, $2...) y nunca se concatenan al texto SQL.

const serverError = (res, where, error) => {
  console.error(`Error en ${where}:`, error.message);
  res.status(500).json({ success: false, message: "Error interno del servidor" });
};

const notFound = (res) => res.status(404).json({ success: false, message: "Producto no encontrado" });

export const createProductController = (sql) => ({
  // HU01 · GET /api/products
  getProducts: async (req, res) => {
    try {
      const products = await sql`
        SELECT id, name, price, image, created_at
        FROM products
        ORDER BY created_at DESC, id DESC
      `;
      // Contrato: la lista siempre viaja en "data". Tabla vacía -> 200 con data: []
      res.status(200).json({ success: true, data: products });
    } catch (error) {
      serverError(res, "getProducts", error);
    }
  },

  // HU03 · GET /api/products/:id  (cargar el producto para editarlo)
  getProduct: async (req, res) => {
    try {
      const [product] = await sql`
        SELECT id, name, price, image, created_at
        FROM products
        WHERE id = ${req.productId}
      `;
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
      const [product] = await sql`
        INSERT INTO products (name, price, image)
        VALUES (${name}, ${price}, ${image})
        RETURNING id, name, price, image, created_at
      `;
      res.status(201).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "createProduct", error);
    }
  },

  // HU03 · PUT /api/products/:id  (guarda el formulario completo)
  updateProduct: async (req, res) => {
    const { name, price, image } = req.body;
    try {
      const [product] = await sql`
        UPDATE products
        SET name = ${name}, price = ${price}, image = ${image}
        WHERE id = ${req.productId}
        RETURNING id, name, price, image, created_at
      `;
      if (!product) return notFound(res);
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "updateProduct", error);
    }
  },

  // HU04 · DELETE /api/products/:id
  deleteProduct: async (req, res) => {
    try {
      const [product] = await sql`
        DELETE FROM products
        WHERE id = ${req.productId}
        RETURNING id, name, price, image, created_at
      `;
      if (!product) return notFound(res);
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      serverError(res, "deleteProduct", error);
    }
  },
});

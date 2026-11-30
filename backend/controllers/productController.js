// Controlador de productos.
// Recibe el cliente SQL por inyección para poder probarlo sin una base real.
export const createProductController = (sql) => ({
  // HU01 · GET /api/products
  getProducts: async (req, res) => {
    try {
      const products = await sql`
        SELECT id, name, price, image, created_at
        FROM products
        ORDER BY created_at DESC, id DESC
      `;

      // Contrato acordado: la lista siempre viaja en el campo "data".
      // Con la tabla vacía la respuesta es 200 con data: []
      res.status(200).json({ success: true, data: products });
    } catch (error) {
      console.error("Error en getProducts:", error.message);
      res.status(500).json({ success: false, message: "Error interno del servidor" });
    }
  },
});

// Base de datos falsa en memoria que imita el tagged template de Neon (sql`...`).
// Reconoce las consultas del controlador por su primera palabra y opera sobre un arreglo.
export const createFakeDb = (initial = [], users = []) => {
  let rows = initial.map((r) => ({ ...r }));
  let nextId = rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  const calls = [];

  const sql = async (strings, ...values) => {
    const text = strings.join("$").replace(/\s+/g, " ").trim().toUpperCase();
    calls.push({ text, values });

    if (text.startsWith("SELECT") && text.includes("FROM USERS")) {
      return users.filter((u) => u.email === values[0]);
    }
    if (text.startsWith("SELECT") && text.includes("WHERE ID")) {
      return rows.filter((r) => r.id === values[0]);
    }
    if (text.startsWith("SELECT")) {
      return [...rows].sort((a, b) => b.id - a.id);
    }
    if (text.startsWith("INSERT")) {
      const [name, price, image] = values;
      const product = { id: nextId++, name, price: price.toFixed(2), image, created_at: new Date().toISOString() };
      rows.push(product);
      return [product];
    }
    if (text.startsWith("UPDATE")) {
      const [name, price, image, id] = values;
      const product = rows.find((r) => r.id === id);
      if (!product) return [];
      Object.assign(product, { name, price: price.toFixed(2), image });
      return [product];
    }
    if (text.startsWith("DELETE")) {
      const product = rows.find((r) => r.id === values[0]);
      rows = rows.filter((r) => r.id !== values[0]);
      return product ? [product] : [];
    }
    throw new Error(`Consulta no soportada por la base falsa: ${text}`);
  };

  return { sql, calls, get rows() { return rows; } };
};

export const sampleProducts = () => [
  { id: 1, name: "Audífonos inalámbricos", price: "899.00", image: "https://example.com/audifonos.jpg" },
  { id: 2, name: "Reloj minimalista", price: "1249.50", image: "https://example.com/reloj.jpg" },
];

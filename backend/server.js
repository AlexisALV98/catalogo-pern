import dotenv from "dotenv";
import { sql } from "./config/db.js";
import { createApp } from "./app.js";
import { getJwtSecret } from "./auth/config.js";

dotenv.config({ quiet: true });

const PORT = process.env.PORT || 3000;

// Si falta JWT_SECRET la API no arranca: mejor un error claro que sesiones inseguras
try {
  getJwtSecret();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const app = createApp(sql);

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});

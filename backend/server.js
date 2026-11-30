import dotenv from "dotenv";
import { sql } from "./config/db.js";
import { createApp } from "./app.js";

dotenv.config({ quiet: true });

const PORT = process.env.PORT || 3000;
const app = createApp(sql);

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});

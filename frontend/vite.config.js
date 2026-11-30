import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En desarrollo, /api se reenvía a Express: React y la API quedan en el mismo origen
    // y la cookie de sesión viaja sin configuración extra.
    proxy: { "/api": "http://localhost:3000" },
  },
});

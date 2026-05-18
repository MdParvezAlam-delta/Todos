import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
       target: "https://todos-backend-facx.onrender.com",               // it means /api == https://todos-backend-facx.onrender.com/api
      },
    },
  },
});
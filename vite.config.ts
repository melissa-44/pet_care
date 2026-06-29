import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import netlify from "@netlify/vite-plugin";

export default defineConfig({
  plugins: [react(), netlify()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:5174"
    }
  }
});

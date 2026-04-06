import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // @ maps to src/
    },
  },
  server: {
    port: 5173,
    proxy: {
      // All /api requests in dev are proxied to the backend — no CORS needed
      "/api": {
        target:       "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});

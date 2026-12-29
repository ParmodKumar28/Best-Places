import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const api = process.env.API_URL || "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": api, "/uploads": api } },
  build: { chunkSizeWarningLimit: 1200 }, // the map library is large, and only loads when a map is shown
});

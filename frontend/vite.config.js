import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// During `npm run dev`, /api calls go to the Python backend on port 5001.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://127.0.0.1:5001" } },
});

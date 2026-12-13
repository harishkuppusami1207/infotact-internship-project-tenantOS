import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // If abc.localhost:5173 does not open, uncomment the next line:
    // host: true,
  },
});

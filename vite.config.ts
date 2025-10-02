import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// IMPORTANT: this must be the default export, exactly like this
export default defineConfig({
  plugins: [react()],
  define: {
    global: "window", // SockJS fix
  },
  server: {
    proxy: {
      // Any request that starts with /api will be proxied to the backend
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
        // rewrite is NOT needed because your requests already start with /api
      },
    },
  },
});

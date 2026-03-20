import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      "/og-api": {
        target: "https://hub-api.opengradient.ai",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/og-api/, "/api/v0"),
        headers: {
          Referer: "https://hub.opengradient.ai/",
          Origin: "https://hub.opengradient.ai",
        },
      },
    },
  },
});

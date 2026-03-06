import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import UnoCSS from "unocss/vite";

export default defineConfig({
  plugins: [UnoCSS(), preact()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
      "/ws": { target: "ws://localhost:8001", ws: true },
    },
  },
});

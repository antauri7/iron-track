import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  define: {
    __APP_VERSION__: JSON.stringify(
      JSON.parse(
        readFileSync(new URL("./package.json", import.meta.url), "utf8"),
      ).version,
    ),
  },
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["kong-icon-192.png", "kong-icon-512.png"],
      manifest: {
        name: "Kong Tracert Gym",
        short_name: "Kong Tracert Gym",
        description: "Registro privado de entrenamiento de fuerza",
        theme_color: "#080C12",
        background_color: "#080C12",
        display: "standalone",
        start_url: "./",
        scope: "./",
        lang: "es-MX",
        icons: [
          { src: "kong-icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "kong-icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "kong-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,woff2}"],
        navigateFallback: "index.html",
      },
    }),
  ],
});

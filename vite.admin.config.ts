import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));

/** Tableau de bord servi par le Worker à la racine de admin.universpk.com. */
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { "~": srcDir } },
  publicDir: false,
  build: {
    outDir: "build/client",
    emptyOutDir: false,
    rollupOptions: { input: "_admin/index.html" },
  },
});

import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  // GitHub Pages serves from /tsanim/ (the repo name)
  base: "/tsanim/",

  resolve: {
    alias: {
      // map bare "tsanim" imports to the source
      "tsanim": resolve(__dirname, "src/browser/index.ts"),
      "tsanim/browser": resolve(__dirname, "src/browser/index.ts"),
    },
  },

  build: {
    outDir: "dist-web",
    rollupOptions: {
      input: {
        // build both pages
        index: resolve(__dirname, "index.html"),
        playground: resolve(__dirname, "playground.html"),
      },
    },
  },
});

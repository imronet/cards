import { defineConfig } from "vite";
import { publishCardsSchemasPlugin } from "./scripts/publish-schemas.mjs";

export default defineConfig({
  base: "/",
  plugins: [publishCardsSchemasPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        oritinerary: "oritinerary/index.html",
      },
    },
  },
});

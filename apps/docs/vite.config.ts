import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        oritinerary: "oritinerary/index.html",
      },
    },
  },
});

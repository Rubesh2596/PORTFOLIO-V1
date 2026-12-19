import { resolve } from "node:path";
export default {
  base: "./",
  build: {
    outDir: "docs",
    rolldownOptions: {
      input: [
        "index",
        "analytics",
        "work",
        "experience",
        "skills",
        "about",
        "contact",
      ].map((page) => resolve(import.meta.dirname, page + ".html")),
    },
  },
};

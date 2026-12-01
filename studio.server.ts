import { defineServerConfig } from "@fumadocs-editor/studio";
import tailwindcss from "@tailwindcss/postcss";

export default defineServerConfig({
  authenticate: ({ payload }) =>
    payload === process.env.STUDIO_TOKEN ? { write: true } : null,
  upload: { maxBytes: 5 * 1024 * 1024 },
  vite: {
    css: {
      postcss: {
        plugins: [tailwindcss()],
      },
    },
  },
});

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { localApi } from "./server/vite-api.mjs";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load `.env*` plus process env so `vite dev` / `vite preview` can serve
  // /api/chat and /api/contact locally with the same handlers as production.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss(), localApi({ ...process.env, ...env })],
    server: {
      watch: {
        // Office can leave locked temp files in public/ (e.g. while editing the CV PDF);
        // ignoring them prevents the file watcher from crashing the dev server.
        ignored: ["**/*.tmp", "**/~$*", "**/.~lock.*"],
      },
    },
    build: {
      target: "es2022",
      cssCodeSplit: true,
      chunkSizeWarningLimit: 900,
    },
  };
});

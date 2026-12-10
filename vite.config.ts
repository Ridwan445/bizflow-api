import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The sandbox preview proxies to this dev server with the public preview host.
// Vite 5.4 does not read __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS on its own, so
// consume the platform-provided allowlist here. Only applied in preview mode;
// with the flag unset Vite keeps its default host protection.
const previewHosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);
const previewMode = process.env.BASE44_PREVIEW_MODE === "1";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    host: true,
    port: 3000,
    allowedHosts: previewMode && previewHosts.length > 0 ? previewHosts : undefined,
  },
});

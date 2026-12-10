import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Preview-only host allowlist: the sandbox proxy forwards
// Host: <port>-<sandbox id>.<sandbox host domain> to this dev server.
const previewHosts: string[] = [".localhost"];
if (process.env.BASE44_PREVIEW_MODE === "1") {
  if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
    previewHosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
  }
  if (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS) {
    previewHosts.push(process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS);
  }
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts: previewHosts,
    watch: { usePolling: process.env.BASE44_PREVIEW_MODE === "1" },
  },
});

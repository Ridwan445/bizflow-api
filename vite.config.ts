import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Bind mounts in containers often miss native file events, so preview mode
// falls back to polling for hot reload.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    strictPort: true,
    watch:
      process.env.BASE44_PREVIEW_MODE === '1'
        ? { usePolling: true, interval: 400 }
        : undefined,
  },
})

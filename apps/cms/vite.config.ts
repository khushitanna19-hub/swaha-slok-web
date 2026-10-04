import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// CMS dev server → http://localhost:3002 (CORS origin allowed by API)
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3002,
    strictPort: true,
  },
});

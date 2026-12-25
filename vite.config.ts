import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/dervis-kayit/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5111,
  },
});

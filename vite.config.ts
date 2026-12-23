import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 3000 }, server: { port: 5199, strictPort: true } });

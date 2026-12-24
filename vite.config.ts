import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
export default defineConfig({ base: './', define: { 'import.meta.env.VITE_VERSION': JSON.stringify(version) }, build: { chunkSizeWarningLimit: 3000 }, server: { port: 5199, strictPort: true } });

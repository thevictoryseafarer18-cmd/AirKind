import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: { host: '0.0.0.0', allowedHosts: true },
  build: { target: 'es2020', cssCodeSplit: false },
});

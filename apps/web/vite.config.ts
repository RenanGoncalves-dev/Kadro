import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@kadro/core': path.resolve(__dirname, '../../packages/core/src/index.ts'),
      '@kadro/storage': path.resolve(__dirname, '../../packages/storage/src/index.ts'),
      '@kadro/engine': path.resolve(__dirname, '../../packages/engine/src/index.ts'),
      '@kadro/diagrams': path.resolve(__dirname, '../../packages/diagrams/src/index.ts'),
      '@kadro/interop': path.resolve(__dirname, '../../packages/interop/src/index.ts'),
      '@kadro/docs-gen': path.resolve(__dirname, '../../packages/docs-gen/src/index.ts'),
      '@kadro/plugins': path.resolve(__dirname, '../../packages/plugins/src/index.ts'),
      '@kadro/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});

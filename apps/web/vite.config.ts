import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import type { Plugin } from 'vite';
import { createServiceWorkerSource } from './src/service-worker-source';

function offlineServiceWorker(): Plugin {
  return {
    name: 'kadro-offline-service-worker',
    generateBundle(_options, bundle) {
      const assets = Object.keys(bundle)
        .filter((fileName) => !fileName.endsWith('.map'))
        .map((fileName) => `/${fileName}`);
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: createServiceWorkerSource(assets),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineServiceWorker()],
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

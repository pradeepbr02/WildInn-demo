import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { safariBase } from './src/lib/paths';

export default defineConfig({
  base: `${safariBase}/`,
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom', 'lucide-react'],
    alias: {
      '@': path.resolve(__dirname, '.'),
      '@wild': path.resolve(__dirname, '../frontend/src/shared'),
    },
  },
  server: {
    fs: {
      allow: [
        searchForWorkspaceRoot(__dirname),
        path.resolve(__dirname, '../frontend/src/shared'),
        path.resolve(__dirname, '../frontend/public/fonts'),
      ],
    },
  },

  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion-vendor': ['motion'],
        },
      },
    },
  },
});

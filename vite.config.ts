import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  preview: {
    port: 4173,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router)/ },
            { name: 'motion-vendor', test: /node_modules[\\/](framer-motion|lenis)/ },
            { name: 'ui-vendor', test: /node_modules[\\/](@radix-ui|cmdk|lucide-react)/ },
            { name: 'query-vendor', test: /node_modules[\\/](@tanstack|zustand)/ },
          ],
        },
      },
    },
  },
});

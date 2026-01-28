import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      // Enable better development experience
      jsxRuntime: 'automatic',
    }),
  ],
  server: {
    port: 3000,
    // Show overlay for build errors
    hmr: {
      overlay: true
    }
  },
  // Better TypeScript error handling
  esbuild: {
    // Show more detailed errors
    logOverride: { 'this-is-undefined-in-esm': 'silent' }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@common': path.resolve(__dirname, 'src/common'),
    },
  },
  define: {
    global: 'globalThis', // 👈 Fix for draft-js
    __DEV__: JSON.stringify(process.env.NODE_ENV === 'development')
  },
  // Better build error reporting
  build: {
    // Show more detailed warnings
    rollupOptions: {
      onwarn(warning, warn) {
        // Show all warnings in development
        if (process.env.NODE_ENV === 'development') {
          console.warn(warning);
        }
        warn(warning);
      },
    },
  }
});

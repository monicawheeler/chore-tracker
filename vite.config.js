import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Allows you to use clean absolute imports like '@/components/ChoreCard'
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true, // Automatically opens the app in your browser on npm run dev
  },
  build: {
    outDir: 'dist',
    minify: 'esbuild',
    sourcemap: false, // Keeps production builds lightweight for Netlify
  },
});
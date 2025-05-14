// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';
// import path from 'path';

// export default defineConfig({
//   plugins: [react()],
//   build: {
//     outDir:'dist',
//   },
//   resolve:{
//     alias:{
//       "@":path.resolve(__dirname,"./src"),
//     },
//   },
// });

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      process: 'process/browser', // 🔥 aqui está o polyfill
    },
  },
  define: {
    'process.env': {}, // evita erro de process.env
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3300'
    }
  }
});

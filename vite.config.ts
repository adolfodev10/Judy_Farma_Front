import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          shadcn: ['@/components/shadcn'],
        }
      }
    },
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


// import { defineConfig } from 'vite';

// export default defineConfig({
//   build: {
//     chunkSizeWarningLimit: 1500, 
//     rollupOptions: {
//       output: {
//         manualChunks: {
//           Cria arquivos separados para libs grandes
//           react: ['react', 'react-dom'],
//           shadcn: ['@/components/shadcn'],
//         }
//       }
//     }
//   }
// })






import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isPublicStudent = process.env.VITE_APP_MODE === 'student';

export default defineConfig({
  plugins: [react()],
  define: {
    __CYBERBODHA_PUBLIC_STUDENT__: isPublicStudent,
  },
  resolve: isPublicStudent
    ? {
        alias: [
          {
            find: /^\.\/views\/InstructorStudioView$/,
            replacement: path.resolve(__dirname, 'src/views/StudentBlockedStudioStub.tsx'),
          },
          {
            find: /^\.\/components\/InstructorGateModal$/,
            replacement: path.resolve(__dirname, 'src/components/StudentNullModal.tsx'),
          },
        ],
      }
    : undefined,
  build: {
    target: 'es2022',
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'es2022',
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api/auth': {
        target: process.env.LAB_CONSOLE_PROXY_TARGET || 'http://100.67.217.64:8787',
        changeOrigin: true,
      },
      '/api/lab': {
        target: process.env.LAB_CONSOLE_PROXY_TARGET || 'http://100.67.217.64:8787',
        changeOrigin: true,
        ws: true,
      },
    },
  },
});

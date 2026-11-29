import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isPublicStudent = process.env.VITE_APP_MODE === 'student';

export default defineConfig({
  plugins: [react(), viteSingleFile()],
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
    outDir: 'dist-standalone',
    emptyOutDir: true,
  },
});

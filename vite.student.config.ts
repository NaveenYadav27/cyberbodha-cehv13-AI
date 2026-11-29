import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Dedicated Public Student Build (VITE_APP_MODE=student).
 * Physically strips InstructorStudioView, InstructorGateModal, instructor PIN checks,
 * and instructor-only authoring forms from the compiled bundle.
 */
export default defineConfig({
  plugins: [react()],
  define: {
    __CYBERBODHA_PUBLIC_STUDENT__: true,
  },
  resolve: {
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
  },
  build: {
    target: 'es2022',
    outDir: 'dist-student',
    emptyOutDir: true,
  },
});

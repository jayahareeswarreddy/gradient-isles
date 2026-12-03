import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',   // relative asset paths, so the build works on GitHub Pages under /gradient-isles/
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1600,
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',   // relative asset paths, so the build works on GitHub Pages under /gradient-isles/
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1600,
    rolldownOptions: {
      output: {
        // big libraries get their own long-lived chunks, so a content change does not re-download three.js
        // A group also takes the dependencies of what it matches, so the lowest-level libraries go first:
        // three before anything built on it, react before r3f. Otherwise postfx swallows three.js, or the
        // leftovers form a chunk cycle that breaks React at startup.
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/, priority: 50 },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]/, priority: 40 },
            { name: 'r3f', test: /node_modules[\\/]@react-three[\\/](fiber|drei)[\\/]/, priority: 30 },
            { name: 'postfx', test: /node_modules[\\/](postprocessing|@react-three[\\/]postprocessing)[\\/]/, priority: 20 },
            { name: 'katex', test: /node_modules[\\/]katex[\\/]/, priority: 20 },
          ],
        },
      },
    },
  },
});

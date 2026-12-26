import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths so the build also works under a GitHub Pages sub-folder.
  base: './',
  build: { chunkSizeWarningLimit: 1600 },
  test: { include: ['tests/unit/**/*.test.js'] },
});

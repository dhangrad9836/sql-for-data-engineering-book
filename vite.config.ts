import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths work on GitHub Pages project sites, whatever the repo name.
export default defineConfig({
  plugins: [react()],
  base: './',
});

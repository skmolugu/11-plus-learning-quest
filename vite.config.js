import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves this project from a subdirectory, not the domain root.
  // An explicit base keeps generated JS/CSS URLs correct even without a trailing slash.
  base: '/11-plus-learning-quest/',
});

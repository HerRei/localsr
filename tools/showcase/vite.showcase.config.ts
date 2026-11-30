import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// The showcase: the real interface with a scripted host, built for a static site folder
// (relative paths, ES modules).
export default defineConfig({
  base: './',
  plugins: [svelte()],
  build: {
    outDir: 'dist-showcase',
    emptyOutDir: true,
    target: 'es2020',
    rollupOptions: { input: 'showcase.html' },
  },
});

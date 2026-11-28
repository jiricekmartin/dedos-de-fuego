import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// GitHub Pages serves the site from https://<user>.github.io/<repo>/,
// so every asset URL must be prefixed with the repository name.
export default defineConfig({
  base: '/dedos-de-fuego/',
  plugins: [svelte()],
});

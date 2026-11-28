import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  // Enables <script lang="ts"> inside .svelte files.
  preprocess: vitePreprocess(),
};

import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Version comes from package.json — bump it there (see "Versioning" in README.md). */
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};

/** Short commit hash of the build, or '' when git is not available. */
function commitHash(): string {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
}

// GitHub Pages serves the site from https://<user>.github.io/<repo>/,
// so every asset URL must be prefixed with the repository name.
export default defineConfig({
  base: '/dedos-de-fuego/',
  plugins: [svelte()],
  // Build information shown in the page footer.
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commitHash()),
    __APP_BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
});

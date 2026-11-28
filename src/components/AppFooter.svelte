<script lang="ts">
  /** Small footer with the app version and build details. */
  const REPO = 'https://github.com/jiricekmartin/dedos-de-fuego';

  const version = __APP_VERSION__;
  const commit = __APP_COMMIT__;
  const dev = import.meta.env.DEV;
  const built = new Date(`${__APP_BUILD_DATE__}T00:00:00Z`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
</script>

<footer class="app-footer">
  <span>Dedos de Fuego</span>
  <a href="{REPO}/blob/main/CHANGELOG.md" target="_blank" rel="noopener" title="What changed in each version">
    v{version}{dev ? '-dev' : ''}
  </a>
  {#if commit}
    <span aria-hidden="true">·</span>
    <a href="{REPO}/commit/{commit}" target="_blank" rel="noopener" title="Build commit">{commit}</a>
  {/if}
  {#if !dev}
    <span aria-hidden="true">·</span>
    <span>built {built}</span>
  {/if}
</footer>

<style>
  .app-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.2rem 0.45rem;
    padding: 1.5rem 1rem 1.25rem;
    border-top: 1px solid var(--border);
    color: var(--muted);
    font-size: 0.8rem;
  }

  a {
    color: inherit;
    text-decoration: underline dotted;
    text-underline-offset: 2px;
  }

  a:hover {
    color: var(--accent);
  }

  /* Keep it above the fixed play bar on phones, tablets and touch screens. */
  @media (max-width: 1100px), (pointer: coarse) {
    .app-footer {
      padding-bottom: calc(5rem + env(safe-area-inset-bottom));
    }
  }
</style>

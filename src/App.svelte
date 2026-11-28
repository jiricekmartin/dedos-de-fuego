<script lang="ts">
  import { router, href } from './lib/router.svelte';
  import DailyView from './views/DailyView.svelte';
  import SongListView from './views/SongListView.svelte';
  import SongView from './views/SongView.svelte';
  import GlossaryView from './views/GlossaryView.svelte';
  import TermPopover from './components/TermPopover.svelte';
  import AppFooter from './components/AppFooter.svelte';

  const nav = [
    { label: 'Today', route: { name: 'daily' } as const, match: ['daily'] },
    { label: 'Songs', route: { name: 'songs' } as const, match: ['songs', 'song'] },
    { label: 'Glossary', route: { name: 'glossary' } as const, match: ['glossary'] },
  ];
</script>

<header class="topbar" data-overlay>
  <a class="brand" href={href({ name: 'daily' })}>
    <img src="{import.meta.env.BASE_URL}favicon.svg" alt="" width="28" height="28" />
    <span>Dedos de Fuego</span>
  </a>
  <nav>
    {#each nav as item (item.label)}
      <a
        href={href(item.route)}
        class:active={item.match.includes(router.current.name)}
        aria-current={item.match.includes(router.current.name) ? 'page' : undefined}
      >
        {item.label}
      </a>
    {/each}
  </nav>
</header>

<main class="container">
  {#if router.current.name === 'daily'}
    <DailyView />
  {:else if router.current.name === 'songs'}
    <SongListView />
  {:else if router.current.name === 'song'}
    {#key router.hash}
      <SongView id={router.current.id} loop={router.current.loop} />
    {/key}
  {:else if router.current.name === 'glossary'}
    <GlossaryView term={router.current.term} />
  {/if}
</main>

<AppFooter />

<TermPopover />

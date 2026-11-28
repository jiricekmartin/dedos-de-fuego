<script lang="ts">
  import { tick } from 'svelte';
  import { glossaryCategories, glossaryList, type GlossaryEntry } from '../data/glossary';
  import RichText from '../components/RichText.svelte';

  let { term }: { term?: string } = $props();

  let query = $state('');

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');

  /** Plain searchable text of an entry (without [[link]] markup). */
  const haystack = (e: GlossaryEntry) =>
    normalize(
      [e.term, e.key, ...(e.aliases ?? []), e.short, e.more ?? '']
        .join(' ')
        .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, l) => l ?? k),
    );

  const filtered = $derived.by(() => {
    const q = normalize(query.trim());
    return q ? glossaryList.filter((e) => haystack(e).includes(q)) : glossaryList;
  });

  const groups = $derived(
    glossaryCategories
      .map((cat) => ({ cat, items: filtered.filter((e) => e.category === cat) }))
      .filter((g) => g.items.length),
  );

  // Coming from "Open in glossary": scroll to and flash the entry.
  $effect(() => {
    if (!term) return;
    query = '';
    void tick().then(() => {
      const el = document.getElementById(`term-${term}`);
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  });
</script>

<section>
  <h1>Glossary</h1>
  <p class="muted intro">
    Short, plain-language explanations of the music words used in the lessons. Highlighted words
    anywhere in the app — like <RichText text="[[arpeggio]]" /> — open these explanations.
  </p>

  <input
    class="search"
    type="search"
    placeholder="Search terms… (e.g. tempo, chord, pima)"
    bind:value={query}
    aria-label="Search glossary"
  />

  {#if groups.length === 0}
    <p class="muted">No term matches “{query}”.</p>
  {/if}

  {#each groups as group (group.cat)}
    <h2>{group.cat}</h2>
    <div class="grid">
      {#each group.items as entry (entry.key)}
        <article class="card entry" class:highlight={entry.key === term} id="term-{entry.key}">
          <h3>{entry.term}</h3>
          <p><RichText text={entry.short} /></p>
          {#if entry.more}<p class="more"><RichText text={entry.more} /></p>{/if}
          {#if entry.aliases?.length}
            <p class="aliases muted">Also: {entry.aliases.join(', ')}</p>
          {/if}
        </article>
      {/each}
    </div>
  {/each}
</section>

<style>
  .intro {
    max-width: 65ch;
  }

  .search {
    width: 100%;
    max-width: 420px;
    min-height: 44px;
    padding: 0 0.9rem;
    margin-bottom: 0.5rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  h2 {
    margin-top: 1.5rem;
    font-size: 1.1rem;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .grid {
    display: grid;
    gap: 0.75rem;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }

  .entry {
    scroll-margin-top: 5rem;
  }

  .entry.highlight {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  h3 {
    font-size: 1.05rem;
    color: var(--term);
    margin-bottom: 0.3rem;
  }

  p {
    margin: 0 0 0.5rem;
    font-size: 0.94rem;
  }

  .more {
    color: var(--muted);
  }

  .aliases {
    font-size: 0.8rem;
    margin: 0;
  }
</style>

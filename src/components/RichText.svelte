<script lang="ts">
  /**
   * Renders teaching text. Glossary links are written as [[term]] or
   * [[term|visible label]]; they are highlighted and open a short explanation
   * when clicked. Use `plain` inside links/buttons, where nested buttons are not allowed.
   */
  import { glossary } from '../data/glossary';
  import { termPopup } from '../lib/termPopup.svelte';

  let { text, plain = false }: { text: string; plain?: boolean } = $props();

  type Segment = { kind: 'text'; value: string } | { kind: 'term'; key: string; label: string };

  const segments = $derived.by(() => {
    const out: Segment[] = [];
    const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
    let last = 0;
    for (const match of text.matchAll(re)) {
      if (match.index > last) out.push({ kind: 'text', value: text.slice(last, match.index) });
      const key = match[1].trim();
      const label = (match[2] ?? match[1]).trim();
      if (glossary[key]) {
        out.push({ kind: 'term', key, label });
      } else {
        if (import.meta.env.DEV) console.warn(`Unknown glossary term "${key}"`);
        out.push({ kind: 'text', value: label });
      }
      last = match.index + match[0].length;
    }
    if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
    return out;
  });
</script>

{#each segments as seg, i (i)}{#if seg.kind === 'text'}{seg.value}{:else if plain}<span class="term plain">{seg.label}</span>{:else}<button
      type="button"
      class="term"
      aria-haspopup="dialog"
      aria-expanded={termPopup.key === seg.key}
      onclick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        termPopup.open(seg.key, e.currentTarget);
      }}>{seg.label}</button
    >{/if}{/each}

<style>
  .term.plain {
    cursor: inherit;
  }
</style>

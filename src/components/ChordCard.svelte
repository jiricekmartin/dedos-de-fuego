<script lang="ts">
  import type { ChordShape } from '../types/song';
  import ChordDiagram from './ChordDiagram.svelte';
  import RichText from './RichText.svelte';

  let { chord }: { chord: ChordShape } = $props();
</script>

<div class="chord-card">
  <div class="head">
    <span class="symbol">{chord.name}</span>
    <div>
      <div class="full">{chord.fullName}</div>
      <span class="chip quality q-{chord.quality.replace(/\s.*/, '')}">{chord.quality} chord</span>
    </div>
  </div>

  <div class="body">
    <ChordDiagram {chord} width={260} />
    <div class="info">
      <div class="notes" aria-label="Notes in the chord">
        {#each chord.notes as note, i (note)}
          <span class="note" class:root={i === 0} title={i === 0 ? 'Root' : undefined}>{note}</span>
        {/each}
      </div>
      <p><RichText text={chord.description} /></p>
    </div>
  </div>
</div>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .symbol {
    display: grid;
    place-items: center;
    min-width: 3.2rem;
    height: 3.2rem;
    padding: 0 0.5rem;
    border-radius: 10px;
    background: var(--accent);
    color: var(--accent-text);
    font-size: 1.5rem;
    font-weight: 800;
  }

  .full {
    font-weight: 700;
    font-size: 1.1rem;
  }

  .quality.q-minor {
    background: #e3e9f7;
    color: #33508f;
  }
  .quality.q-major {
    background: #f8ecd2;
    color: #8a5a00;
  }
  .quality.q-dominant {
    background: #f1e0f5;
    color: #6f2f88;
  }

  @media (prefers-color-scheme: dark) {
    .quality.q-minor {
      background: #22304d;
      color: #a9c1f5;
    }
    .quality.q-major {
      background: #3d3018;
      color: #f2cf86;
    }
    .quality.q-dominant {
      background: #392243;
      color: #deb1ef;
    }
  }

  /* Horizontal chord picture on top, explanation underneath. */
  .body {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .info {
    min-width: 0;
  }

  .info p {
    margin: 0.5rem 0 0;
    font-size: 0.92rem;
  }

  .notes {
    display: flex;
    gap: 0.35rem;
  }

  .note {
    display: grid;
    place-items: center;
    min-width: 2rem;
    height: 2rem;
    border-radius: 999px;
    border: 1.5px solid var(--border);
    font-weight: 700;
  }

  .note.root {
    border-color: var(--accent);
    color: var(--accent);
  }
</style>

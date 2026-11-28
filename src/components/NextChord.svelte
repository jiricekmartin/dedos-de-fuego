<script lang="ts">
  /**
   * Preview of the next chord change, so the left hand can prepare in time.
   * Also lists "guide fingers" — fingers that stay on the same string and fret
   * between the two chords and should not be lifted.
   */
  import type { ChordShape, StringNumber } from '../types/song';
  import { STRING_LABELS } from '../lib/music';
  import ChordDiagram from './ChordDiagram.svelte';

  let {
    current,
    next,
    measure,
    distance,
    compact = false,
  }: {
    current?: ChordShape;
    next: ChordShape;
    /** 0-based measure index where the next chord starts. */
    measure: number;
    /** How many measures from now (1 = the very next measure). */
    distance: number;
    /** Small single-row version for phones. */
    compact?: boolean;
  } = $props();

  const staying = $derived.by(() => {
    if (!current) return [];
    const out: { string: StringNumber; fret: number; finger: number }[] = [];
    for (const [key, pos] of Object.entries(next.positions)) {
      const s = Number(key) as StringNumber;
      const cur = current.positions[s];
      if (pos && cur && pos.fret > 0 && cur.fret === pos.fret && cur.finger === pos.finger) {
        out.push({ string: s, fret: pos.fret, finger: pos.finger });
      }
    }
    return out;
  });

  const when = $derived(distance === 1 ? 'next measure' : `in ${distance} measures`);
</script>

{#snippet tip()}
  {#if current}
    {#if staying.length}
      Keep
      {#each staying as s, i (s.string)}{i > 0 ? (i === staying.length - 1 ? ' and ' : ', ') : ''}<strong>finger {s.finger}</strong> on {STRING_LABELS[s.string]}{s.fret}{/each}
      — {staying.length === 1 ? 'it stays' : 'they stay'} down.
    {:else}
      All fingers move — lift them together and place the new shape at once.
    {/if}
  {/if}
{/snippet}

{#if compact}
  <div class="compact-wrap">
  <div class="next compact" aria-live="polite">
    <ChordDiagram chord={next} width={118} compact />
    <div class="text">
      <div class="line">
        <span class="label">Next</span>
        <strong class="name">{next.name}</strong>
        <span class="when">{when} · m. {measure + 1}</span>
      </div>
      <p class="tip">{@render tip()}</p>
    </div>
  </div>
  </div>
{:else}
  <div class="next" aria-live="polite">
    <div class="head">
      <span class="label">Next chord</span>
      <strong class="name">{next.name}</strong>
      <span class="muted full">{next.fullName}</span>
      <span class="when">{when} · m. {measure + 1}</span>
    </div>
    <div class="body">
      <ChordDiagram chord={next} width={180} />
      <p class="tip">{@render tip()}</p>
    </div>
  </div>
{/if}

<style>
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.1rem 0.45rem;
    margin-bottom: 0.3rem;
  }

  .label {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted);
    font-weight: 600;
  }

  .name {
    font-size: 1.25rem;
    color: var(--accent);
  }

  .full {
    font-size: 0.9rem;
  }

  .when {
    margin-left: auto;
    font-size: 0.8rem;
    color: var(--muted);
  }

  .body {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .tip {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: 0.85rem;
    line-height: 1.35;
  }

  /* ---- Compact (phones) ---- */
  .compact-wrap {
    container-type: inline-size;
  }

  /* Narrow column (phone turned sideways): text goes under the picture. */
  @container (max-width: 260px) {
    .compact {
      flex-direction: column;
      align-items: stretch;
      gap: 0.3rem;
    }
  }

  .compact {
    display: flex;
    gap: 0.6rem;
    align-items: center;
  }

  .compact .text {
    flex: 1;
    min-width: 0;
  }

  .compact .line {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 0.35rem;
  }

  .compact .name {
    font-size: 1.1rem;
  }

  .compact .when {
    margin-left: 0;
    font-size: 0.75rem;
  }

  .compact .tip {
    font-size: 0.78rem;
    line-height: 1.3;
    margin-top: 0.1rem;
  }
</style>

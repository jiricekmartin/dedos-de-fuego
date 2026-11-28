<script lang="ts">
  /**
   * Classic vertical chord chart, the way chords are printed in songbooks:
   * strings run top-to-bottom (low E on the left, high e on the right),
   * the thick line at the top is the nut, numbers in dots are left-hand fingers.
   * ○ = play open, × = do not play.
   */
  import type { ChordShape, StringNumber } from '../types/song';
  import { STRING_LABELS } from '../lib/music';

  let { chord }: { chord: ChordShape } = $props();

  const SS = 20; // string spacing
  const FS = 24; // fret spacing
  const LEFT = 16;
  const TOP = 22;
  const order: StringNumber[] = [6, 5, 4, 3, 2, 1];

  const frets = $derived(
    Math.max(4, ...Object.values(chord.positions).map((p) => p?.fret ?? 0)),
  );
  const W = LEFT * 2 + SS * 5;
  const H = $derived(TOP + FS * frets + 22);
  const x = (i: number) => LEFT + i * SS;
</script>

<svg viewBox="0 0 {W} {H}" role="img" aria-label="Chord chart for {chord.fullName}">
  <line class="nut" x1={x(0)} x2={x(5)} y1={TOP} y2={TOP} />
  {#each Array.from({ length: frets }, (_, i) => i + 1) as f (f)}
    <line class="fret" x1={x(0)} x2={x(5)} y1={TOP + f * FS} y2={TOP + f * FS} />
  {/each}
  {#each order as s, i (s)}
    {@const pos = chord.positions[s]}
    <line class="string" x1={x(i)} x2={x(i)} y1={TOP} y2={TOP + frets * FS} />
    <text class="label" x={x(i)} y={H - 4} text-anchor="middle">{STRING_LABELS[s]}</text>
    {#if !pos}
      <text class="mark" x={x(i)} y={TOP - 7} text-anchor="middle">×</text>
    {:else if pos.fret === 0}
      <circle class="open" cx={x(i)} cy={TOP - 11} r="4.5" />
    {:else}
      <circle class="dot" cx={x(i)} cy={TOP + (pos.fret - 0.5) * FS} r="8" />
      <text class="finger" x={x(i)} y={TOP + (pos.fret - 0.5) * FS + 4} text-anchor="middle">{pos.finger}</text>
    {/if}
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: 120px;
    height: auto;
    font-family: var(--font);
  }
  .nut {
    stroke: var(--text);
    stroke-width: 4;
  }
  .fret,
  .string {
    stroke: var(--string);
    stroke-width: 1.2;
  }
  .label {
    font-size: 10px;
    fill: var(--muted);
    font-weight: 700;
  }
  .mark {
    font-size: 13px;
    fill: var(--muted);
    font-weight: 700;
  }
  .open {
    fill: none;
    stroke: var(--text);
    stroke-width: 1.4;
  }
  .dot {
    fill: var(--accent);
  }
  .finger {
    fill: var(--accent-text);
    font-size: 11px;
    font-weight: 800;
  }
</style>

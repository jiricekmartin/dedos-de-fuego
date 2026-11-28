<script lang="ts">
  /**
   * Chord picture drawn on the same horizontal fretboard as the main view
   * (string 1 / high e on top, nut on the left), so every chord in the app
   * looks the same. Numbers in dots are left-hand fingers; ○ = open, × = not played.
   */
  import type { ChordShape } from '../types/song';
  import Fretboard from './Fretboard.svelte';

  let {
    chord,
    width = 220,
    compact = false,
  }: { chord: ChordShape; width?: number; compact?: boolean } = $props();

  // Show at least three frets, more when the shape reaches higher.
  const frets = $derived(
    Math.max(3, ...Object.values(chord.positions).map((p) => p?.fret ?? 0)),
  );
</script>

<!-- `width` is the preferred size; the picture shrinks when its container is narrower. -->
<div class="diagram" style="width:{width}px">
  <Fretboard {chord} {frets} {compact} diagram />
</div>

<style>
  .diagram {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 100%;
  }
</style>

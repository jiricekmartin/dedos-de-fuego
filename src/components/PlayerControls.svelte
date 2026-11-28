<script lang="ts">
  import type { Player } from '../audio/player.svelte';
  import RichText from './RichText.svelte';
  import MuteButton from './MuteButton.svelte';

  let {
    player,
    measureCount,
    startMeasure,
  }: {
    player: Player;
    measureCount: number;
    /** Measure to start from when the loop is off. */
    startMeasure: number;
  } = $props();

  const MIN_BPM = 30;
  const MAX_BPM = 140;

  const measures = $derived(Array.from({ length: measureCount }, (_, i) => i));

  function nudge(delta: number) {
    player.tempo = Math.min(MAX_BPM, Math.max(MIN_BPM, player.tempo + delta));
  }

  function setFrom(v: number) {
    player.loopFrom = v;
    if (player.loopTo < v) player.loopTo = v;
  }

  function setTo(v: number) {
    player.loopTo = v;
    if (player.loopFrom > v) player.loopFrom = v;
  }
</script>

<div class="controls">
  <button
    class="btn primary play"
    onclick={() => player.toggle(startMeasure)}
    aria-label={player.playing ? 'Stop' : 'Play'}
  >
    {#if player.playing}
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></svg>
      Stop
    {:else}
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      Play
    {/if}
  </button>
  <MuteButton {player} />

  <div class="tempo">
    <label for="tempo">
      <RichText text="[[tempo|Tempo]]" />
      <strong>{player.tempo}</strong> <RichText text="[[bpm|BPM]]" />
    </label>
    <div class="tempo-row">
      <button class="btn mini" onclick={() => nudge(-5)} aria-label="Slower by 5 BPM">−</button>
      <input id="tempo" type="range" min={MIN_BPM} max={MAX_BPM} step="1" bind:value={player.tempo} />
      <button class="btn mini" onclick={() => nudge(5)} aria-label="Faster by 5 BPM">+</button>
    </div>
  </div>

  <div class="options">
    <label class="check">
      <!-- In "Click only" mode the metronome is always on. -->
      <input
        type="checkbox"
        checked={player.metronome || player.soundMode === 'metronome'}
        disabled={player.soundMode === 'metronome'}
        onchange={(e) => (player.metronome = e.currentTarget.checked)}
      />
      <RichText text="[[metronome|Metronome]]" /> <span class="muted">(+ count-in)</span>
    </label>

    <div class="loop">
      <label class="check">
        <input type="checkbox" bind:checked={player.loopEnabled} />
        Loop measures
      </label>
      <select
        aria-label="Loop from measure"
        value={player.loopFrom}
        onchange={(e) => setFrom(+e.currentTarget.value)}
        disabled={!player.loopEnabled}
      >
        {#each measures as m (m)}<option value={m}>{m + 1}</option>{/each}
      </select>
      <span class="muted">to</span>
      <select
        aria-label="Loop to measure"
        value={player.loopTo}
        onchange={(e) => setTo(+e.currentTarget.value)}
        disabled={!player.loopEnabled}
      >
        {#each measures as m (m)}<option value={m}>{m + 1}</option>{/each}
      </select>
    </div>
  </div>

  {#if player.countIn !== null}
    <div class="count-in" aria-live="polite">{player.countIn}</div>
  {/if}
</div>

<style>
  .controls {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.25rem;
    padding: 0.75rem 0 1rem;
    margin-bottom: 0.5rem;
    border-bottom: 1px solid var(--border);
  }

  .play {
    min-width: 6.5rem;
  }

  .tempo {
    flex: 1 1 220px;
    min-width: 200px;
  }

  .tempo label {
    display: block;
    font-size: 0.9rem;
  }

  .tempo-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  input[type='range'] {
    flex: 1;
    accent-color: var(--accent);
    min-height: 32px;
  }

  .btn.mini {
    min-height: 34px;
    min-width: 34px;
    padding: 0;
    font-size: 1.1rem;
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.92rem;
  }

  .check {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 30px;
  }

  .loop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  select {
    min-height: 32px;
    padding: 0 0.4rem;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  .count-in {
    position: absolute;
    right: 0;
    top: 0.5rem;
    display: grid;
    place-items: center;
    width: 2.6rem;
    height: 2.6rem;
    border-radius: 999px;
    background: var(--note-active);
    color: #1a1208;
    font-size: 1.4rem;
    font-weight: 800;
  }
</style>

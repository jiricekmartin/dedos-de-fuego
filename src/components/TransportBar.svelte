<script lang="ts">
  /**
   * Compact play/stop bar pinned to the bottom of the screen.
   * Always visible on phones; on wider screens only while playing,
   * so playback can be stopped no matter where the page is scrolled.
   */
  import type { Player } from '../audio/player.svelte';

  let {
    player,
    startMeasure,
    currentMeasure,
  }: { player: Player; startMeasure: number; currentMeasure: number } = $props();

  function nudge(delta: number) {
    player.tempo = Math.min(140, Math.max(30, player.tempo + delta));
  }
</script>

<div class="transport" class:playing={player.playing} role="toolbar" aria-label="Playback">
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

  <span class="where">
    {#if player.countIn !== null}
      Count-in {player.countIn}
    {:else}
      Measure {currentMeasure + 1}{player.loopEnabled ? ' · loop' : ''}
    {/if}
  </span>

  <span class="tempo">
    <button class="btn mini" onclick={() => nudge(-5)} aria-label="Slower by 5 BPM">−</button>
    <span class="bpm"><strong>{player.tempo}</strong> BPM</span>
    <button class="btn mini" onclick={() => nudge(5)} aria-label="Faster by 5 BPM">+</button>
  </span>
</div>

<style>
  .transport {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    display: none;
    align-items: center;
    gap: 0.75rem;
    padding: 0.6rem 1rem;
    padding-bottom: max(0.6rem, env(safe-area-inset-bottom));
    background: color-mix(in srgb, var(--surface) 94%, transparent);
    backdrop-filter: blur(8px);
    border-top: 1px solid var(--border);
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.12);
  }

  /* Desktop: show only while playing. */
  .transport.playing {
    display: flex;
  }

  /* Phones and tablets: always visible. */
  @media (max-width: 860px) {
    .transport {
      display: flex;
    }
  }

  .play {
    min-width: 6rem;
  }

  .where {
    flex: 1;
    min-width: 0;
    font-size: 0.9rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tempo {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .bpm {
    font-size: 0.85rem;
    white-space: nowrap;
  }

  .btn.mini {
    min-height: 40px;
    min-width: 40px;
    padding: 0;
    font-size: 1.2rem;
  }
</style>

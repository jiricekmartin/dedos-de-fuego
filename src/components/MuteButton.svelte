<script lang="ts">
  /**
   * Sound mode switch: guitar on / metronome only / silent.
   * Playback and the moving cursor keep going in every mode, so you can play along
   * on your own guitar. The choice is remembered.
   *
   * - `segmented` (default): three labelled buttons — used in the main controls.
   * - `cycle`: one icon button that steps through the modes — used in the slim bottom bar.
   */
  import type { Player, SoundMode } from '../audio/player.svelte';
  import { settings } from '../storage/settings.svelte';

  let { player, variant = 'segmented' }: { player: Player; variant?: 'segmented' | 'cycle' } =
    $props();

  const MODES: { id: SoundMode; label: string; title: string }[] = [
    { id: 'all', label: 'Sound', title: 'Guitar sound on (plus metronome when it is switched on)' },
    { id: 'metronome', label: 'Click only', title: 'Only the metronome — play the guitar part yourself' },
    { id: 'off', label: 'Silent', title: 'No sound at all — just follow the cursor' },
  ];

  function set(mode: SoundMode) {
    player.soundMode = mode;
    settings.soundMode = mode;
  }

  function cycle() {
    const i = MODES.findIndex((m) => m.id === player.soundMode);
    set(MODES[(i + 1) % MODES.length].id);
  }

  const current = $derived(MODES.find((m) => m.id === player.soundMode) ?? MODES[0]);
</script>

{#snippet icon(mode: SoundMode)}
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    {#if mode === 'metronome'}
      <!-- Metronome: body + swinging arm -->
      <path d="M9 3h6l4 18H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <path d="M12 16l5-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M7 17h10" stroke="currentColor" stroke-width="2" />
    {:else}
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {#if mode === 'off'}
        <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      {:else}
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" />
      {/if}
    {/if}
  </svg>
{/snippet}

{#if variant === 'cycle'}
  <button
    class="btn cycle"
    class:quiet={player.soundMode !== 'all'}
    onclick={cycle}
    aria-label="Sound: {current.label}. Tap to change."
    title={current.title}
  >
    {@render icon(player.soundMode)}
  </button>
{:else}
  <div class="segmented" role="radiogroup" aria-label="Sound">
    {#each MODES as mode (mode.id)}
      <button
        role="radio"
        aria-checked={player.soundMode === mode.id}
        class:selected={player.soundMode === mode.id}
        onclick={() => set(mode.id)}
        title={mode.title}
      >
        {@render icon(mode.id)}
        <span>{mode.label}</span>
      </button>
    {/each}
  </div>
{/if}

<style>
  .cycle {
    min-height: 40px;
    min-width: 40px;
    padding: 0;
    flex: none;
  }

  .cycle.quiet {
    background: var(--accent-soft);
    border-color: var(--accent);
    color: var(--accent);
  }

  .segmented {
    display: inline-flex;
    border: 1px solid var(--border);
    border-radius: 999px;
    overflow: hidden;
    flex: none;
  }

  .segmented button {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    min-height: 40px;
    padding: 0 0.7rem;
    border: none;
    background: var(--surface);
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
  }

  .segmented button + button {
    border-left: 1px solid var(--border);
  }

  .segmented button.selected {
    background: var(--accent-soft);
    color: var(--accent);
  }
</style>

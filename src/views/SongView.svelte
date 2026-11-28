<script lang="ts">
  import type { Position } from '../types/song';
  import { getSong } from '../data/songs';
  import { getChord } from '../data/chords';
  import { href, type LoopRange } from '../lib/router.svelte';
  import { progress } from '../storage/progress.svelte';
  import {
    LEFT_FINGER_NAMES,
    RIGHT_FINGER_NAMES,
    midiOf,
    noteNameWithOctave,
  } from '../lib/music';
  import TabStaff from '../components/TabStaff.svelte';
  import Fretboard from '../components/Fretboard.svelte';
  import ChordCard from '../components/ChordCard.svelte';
  import FingerLegend from '../components/FingerLegend.svelte';
  import RichText from '../components/RichText.svelte';
  import PlayerControls from '../components/PlayerControls.svelte';
  import TransportBar from '../components/TransportBar.svelte';
  import { Player } from '../audio/player.svelte';
  import { onDestroy } from 'svelte';

  let { id, loop }: { id: string; loop?: LoopRange } = $props();

  // App.svelte re-creates this view on every navigation, so reading props once is fine.
  // svelte-ignore state_referenced_locally
  const song = getSong(id);
  const player = song ? new Player(song) : null;
  onDestroy(() => player?.dispose());

  let active = $state<Position>({ m: 0, e: 0 });

  if (song && player) {
    // Resume at the tempo used last time.
    player.tempo = progress.tempo(song.id) ?? song.tempo;
    // A link like #/song/<id>?loop=3-4 pre-selects a practice loop.
    // svelte-ignore state_referenced_locally
    if (loop) {
      const last = song.measures.length - 1;
      player.loopFrom = Math.min(last, loop.from - 1);
      player.loopTo = Math.min(last, loop.to - 1);
      player.loopEnabled = true;
      active = { m: player.loopFrom, e: 0 };
    }
  }

  // Remember the tempo for next time.
  $effect(() => {
    if (song && player) progress.setTempo(song.id, player.tempo);
  });

  // Follow the playback cursor.
  $effect(() => {
    if (player?.position) active = player.position;
  });

  function select(pos: Position) {
    active = pos;
    void player?.preview(pos);
  }
  let showRh = $state(true);
  let showLh = $state(true);

  /** All event positions in playing order — used for stepping with arrow keys. */
  const order = $derived(
    song ? song.measures.flatMap((meas, m) => meas.events.map((_, e) => ({ m, e }))) : [],
  );

  const measure = $derived(song?.measures[active.m]);
  const event = $derived(measure?.events[active.e]);
  const chord = $derived(getChord(measure?.chord));
  const maxFret = $derived(
    song
      ? Math.max(
          0,
          ...song.measures.flatMap((m) => m.events.flatMap((e) => e.notes.map((n) => n.fret))),
        )
      : 0,
  );
  const sortedNotes = $derived(event ? [...event.notes].sort((a, b) => b.string - a.string) : []);

  function step(delta: number) {
    const i = order.findIndex((p) => p.m === active.m && p.e === active.e);
    const next = order[Math.min(order.length - 1, Math.max(0, i + delta))];
    if (next) select(next);
  }

  function onKey(ev: KeyboardEvent) {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement) return;
    if (ev.key === ' ' && player && !(ev.target instanceof HTMLButtonElement)) {
      ev.preventDefault();
      player.toggle(active.m);
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      step(1);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      step(-1);
    }
  }
</script>

<svelte:window onkeydown={onKey} />

{#if !song}
  <section class="card">
    <h1>Song not found</h1>
    <p><a href={href({ name: 'songs' })}>Back to all songs</a></p>
  </section>
{:else}
  <header class="song-head">
    {#if song.kind === 'warmup'}
      <a class="back" href={href({ name: 'daily' })}>← Today</a>
    {:else}
      <a class="back" href={href({ name: 'songs' })}>← Songs</a>
    {/if}
    <h1>{song.title}</h1>
    <div class="meta">
      <span class="chip">{song.timeSignature[0]}/{song.timeSignature[1]}</span>
      <span class="chip">{song.tempo} BPM</span>
      <span class="chip">{song.level}</span>
      <span class="chip">{song.measures.length} measures</span>
    </div>
    <p class="desc"><RichText text={song.description} /></p>
  </header>

  <div class="layout">
    <div class="tab-col card">
      {#if player}
        <PlayerControls {player} measureCount={song.measures.length} startMeasure={active.m} />
      {/if}
      <FingerLegend />
      <div class="toggles">
        <label><input type="checkbox" bind:checked={showRh} /> Right hand (p i m a)</label>
        <label><input type="checkbox" bind:checked={showLh} /> Left hand (1–4)</label>
      </div>
      <TabStaff
        {song}
        {active}
        {showRh}
        {showLh}
        follow={player?.playing ?? false}
        loop={player?.loopEnabled ? { from: player.loopFrom, to: player.loopTo } : null}
        onselect={select}
        onselectmeasure={(m) => select({ m, e: 0 })}
      />
      <p class="hint muted">
        Tap a note to hear it and see it on the fretboard. Play starts from the selected measure.
        Keyboard: Space = play/stop, ← → = step.
      </p>
    </div>

    <aside class="side">
      <div class="board card">
        <div class="board-head">
          <strong>Measure {active.m + 1}</strong>
          {#if chord}<span class="chip">holding {chord.name}</span>{/if}
          <span class="step-btns">
            <button class="btn small" onclick={() => step(-1)} aria-label="Previous note">‹</button>
            <button class="btn small" onclick={() => step(1)} aria-label="Next note">›</button>
          </span>
        </div>
        <Fretboard {chord} notes={event?.notes ?? []} frets={Math.max(5, maxFret + 1)} />
      </div>

      <div class="info">
        {#if sortedNotes.length}
          <div class="card now">
            <h3>{sortedNotes.length > 1 ? 'Pluck together' : 'This note'}</h3>
            <ul>
              {#each sortedNotes as note (note.string)}
                <li>
                  <span class="badge rh-{note.rh}">{note.rh}</span>
                  <span>
                    <strong>{noteNameWithOctave(midiOf(note.string, note.fret))}</strong>
                    — string {note.string}, {note.fret === 0 ? 'open' : `fret ${note.fret}`}
                    <br />
                    <span class="muted">
                      RH: {RIGHT_FINGER_NAMES[note.rh]} · LH: {LEFT_FINGER_NAMES[note.lh ?? 0]}{note.lh
                        ? ` (${note.lh})`
                        : ''}
                    </span>
                  </span>
                </li>
              {/each}
            </ul>
          </div>
        {/if}

        {#if measure?.lesson}
          <div class="card tip">
            <h3>Tip for measure {active.m + 1}</h3>
            <p><RichText text={measure.lesson} /></p>
          </div>
        {/if}

        {#if chord}
          <div class="card">
            <ChordCard {chord} />
          </div>
        {/if}
      </div>
    </aside>
  </div>

  {#if player}
    <TransportBar {player} startMeasure={active.m} currentMeasure={active.m} />
  {/if}
{/if}

<style>
  .song-head {
    margin-bottom: 1rem;
  }

  .back {
    display: inline-block;
    margin-bottom: 0.5rem;
    text-decoration: none;
    font-weight: 600;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.5rem;
  }

  .desc {
    max-width: 70ch;
    margin: 0;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 360px;
    gap: 1rem;
    align-items: start;
  }

  .side {
    position: sticky;
    top: 4.25rem;
    display: grid;
    gap: 1rem;
  }

  .info {
    display: grid;
    gap: 1rem;
  }

  .toggles {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    margin-bottom: 0.5rem;
    font-size: 0.92rem;
  }

  .toggles label {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 32px;
  }

  .hint {
    font-size: 0.85rem;
    margin: 0.25rem 0 0;
  }

  .board {
    padding: 0.75rem;
  }

  .board-head {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.4rem;
  }

  .step-btns {
    margin-left: auto;
    display: flex;
    gap: 0.25rem;
  }

  .btn.small {
    min-height: 34px;
    min-width: 34px;
    padding: 0 0.6rem;
    font-size: 1.1rem;
  }

  h3 {
    font-size: 0.95rem;
  }

  .now ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
    font-size: 0.92rem;
  }

  .now li {
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
  }

  .badge {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 1.7rem;
    height: 1.7rem;
    border-radius: 999px;
    color: #fff;
    font-weight: 800;
    font-style: italic;
  }

  .rh-p {
    background: var(--rh-p);
  }
  .rh-i {
    background: var(--rh-i);
  }
  .rh-m {
    background: var(--rh-m);
  }
  .rh-a {
    background: var(--rh-a);
  }

  .tip p {
    margin: 0;
    font-size: 0.95rem;
  }

  /* Mobile: one column. The fretboard sticks under the top bar while you scroll the tab;
     the explanations follow after the tab. */
  @media (max-width: 860px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
      /* Room for the fixed play/stop bar at the bottom. */
      padding-bottom: 4.5rem;
    }

    .side {
      display: contents;
    }

    .board {
      order: -1;
      position: sticky;
      top: 3.4rem;
      z-index: 5;
    }

    .info {
      order: 1;
    }
  }
</style>

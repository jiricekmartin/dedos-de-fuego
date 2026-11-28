<script lang="ts">
  import type { Position } from '../types/song';
  import { getSong } from '../data/songs';
  import { getChord } from '../data/chords';
  import { levelLabel } from '../data/songs/levels';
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
  import NextChord from '../components/NextChord.svelte';
  import { settings } from '../storage/settings.svelte';
  import { media } from '../lib/media.svelte';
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
    player.soundMode = settings.soundMode;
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

  /**
   * Next chord change after the current measure. Follows the practice loop
   * (wraps from the loop end back to its start); null at the end of the piece.
   */
  const upcoming = $derived.by(() => {
    if (!song) return null;
    const current = song.measures[active.m]?.chord;
    const count = song.measures.length;
    const loopOn = player?.loopEnabled ?? false;
    const from = Math.min(player?.loopFrom ?? 0, player?.loopTo ?? 0);
    const to = Math.max(player?.loopFrom ?? 0, player?.loopTo ?? 0);
    let m = active.m;
    for (let distance = 1; distance <= count; distance++) {
      m++;
      if (loopOn && m > to) m = from;
      else if (m >= count) return null;
      const name = song.measures[m].chord;
      if (name && name !== current) {
        const shape = getChord(name);
        return shape ? { chord: shape, measure: m, distance } : null;
      }
    }
    return null;
  });

  /** The fretboard panel can be folded only on phones held upright. */
  const collapsed = $derived(media.singleColumn && settings.boardCollapsed);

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
      <span class="chip">{levelLabel(song.level)}</span>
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
        <label><input type="checkbox" bind:checked={settings.showRh} /> Right hand (p i m a)</label>
        <label><input type="checkbox" bind:checked={settings.showLh} /> Left hand (1–4)</label>
        <label><input type="checkbox" bind:checked={settings.showNextChord} /> Next chord</label>
      </div>
      <TabStaff
        {song}
        {active}
        showRh={settings.showRh}
        showLh={settings.showLh}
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
      <div class="board card" class:compact={media.compact} data-overlay>
        <div class="board-head">
          <strong>M. {active.m + 1}</strong>
          {#if chord}<span class="chip">holding {chord.name}</span>{/if}
          {#if collapsed && settings.showNextChord && upcoming}
            <span class="chip next-chip">next {upcoming.chord.name}</span>
          {/if}
          <span class="step-btns">
            <button class="btn small" onclick={() => step(-1)} aria-label="Previous note">‹</button>
            <button class="btn small" onclick={() => step(1)} aria-label="Next note">›</button>
            {#if media.singleColumn}
              <button
                class="btn small collapse"
                onclick={() => (settings.boardCollapsed = !settings.boardCollapsed)}
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Show fretboard' : 'Hide fretboard'}
              >
                {collapsed ? '▾' : '▴'}
              </button>
            {/if}
          </span>
        </div>
        {#if !collapsed}
          <Fretboard
            {chord}
            notes={event?.notes ?? []}
            frets={Math.max(5, maxFret + 1)}
            compact={media.compact}
          />
          {#if settings.showNextChord && upcoming}
            <div class="next-wrap">
              <NextChord
                current={chord}
                next={upcoming.chord}
                measure={upcoming.measure}
                distance={upcoming.distance}
                compact={media.compact}
              />
            </div>
          {/if}
        {/if}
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

  /* ---------- Layout ----------
     Default (desktop, tablet, phone turned sideways): tab on the left, fretboard
     column on the right that stays in view while the tab scrolls.
     Phone held upright: one column, see the media query at the end. */
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(280px, 36vw, 360px);
    gap: 1rem;
    align-items: start;
  }

  .side {
    position: sticky;
    top: 4.25rem;
    display: grid;
    /* minmax(0, …) lets the cards shrink to the column instead of sticking out of it
       (a fixed-width chord picture would otherwise be cut off on narrow screens). */
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    /* Never taller than the screen; scroll inside if the explanations are long. */
    max-height: calc(100dvh - 4.25rem - var(--bottom-bar, 0px) - 0.5rem);
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    /* Keep the scroll bar out of the cards: the column reaches into the page margin on
       the right and that extra strip is where the scroll bar is drawn (on iOS it floats
       over the content otherwise). */
    margin-right: -0.75rem;
    padding-right: 0.75rem;
  }

  .info {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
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

  .next-wrap {
    margin-top: 0.6rem;
    padding-top: 0.6rem;
    border-top: 1px dashed var(--border);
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

  .next-chip {
    color: var(--accent);
  }

  .collapse {
    font-size: 0.9rem !important;
  }

  /* Compact board header on small screens. */
  .board.compact {
    padding: 0.5rem 0.6rem;
  }

  .board.compact .board-head {
    gap: 0.35rem;
    margin-bottom: 0.25rem;
    font-size: 0.9rem;
  }

  .board.compact .btn.small {
    min-height: 32px;
    min-width: 32px;
    padding: 0 0.45rem;
  }

  .board.compact .next-wrap {
    margin-top: 0.35rem;
    padding-top: 0.35rem;
  }

  /* Touch devices and narrower screens always show the fixed play bar at the bottom
     (see TransportBar.svelte). The page footer leaves room for it below the content;
     the sticky side column must not reach under it. */
  @media (max-width: 1100px), (pointer: coarse) {
    .layout {
      --bottom-bar: 4.25rem;
    }
  }

  /* Phone turned sideways: very little height. The top bar scrolls away (main.css),
     so the fretboard column can start at the top of the screen; it is a bit narrower. */
  @media (max-height: 500px) {
    .layout {
      grid-template-columns: minmax(0, 1fr) clamp(220px, 34vw, 290px);
      gap: 0.75rem;
    }

    /* Thinner frame so one whole measure of tab fits next to the fretboard column. */
    .tab-col {
      padding: 0.6rem;
    }

    .side {
      top: 0.5rem;
      max-height: calc(100dvh - 1rem - var(--bottom-bar, 0px));
      gap: 0.75rem;
    }
  }

  /* Phone held upright: one column. The fretboard sticks under the top bar while the
     tab scrolls; the explanations follow after the tab. */
  @media (max-width: 699px) and (min-height: 501px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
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

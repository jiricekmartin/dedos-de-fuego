<script lang="ts">
  import type { Level, Song } from '../types/song';
  import { songs, warmups } from '../data/songs';
  import { LEVELS } from '../data/songs/levels';
  import { href } from '../lib/router.svelte';
  import RichText from '../components/RichText.svelte';

  const levels = ([1, 2, 3, 4] as Level[])
    .map((level) => ({ level, info: LEVELS[level], items: songs.filter((s) => s.level === level) }))
    .filter((g) => g.items.length);

  /** Chords in order of first appearance. */
  const chordsOf = (song: Song) => [...new Set(song.measures.map((m) => m.chord).filter(Boolean))];
</script>

<section>
  <h1>Songs</h1>
  <p class="muted intro">
    Pieces sorted by difficulty. Start at level 1 and move on when a piece feels easy at its
    suggested tempo.
  </p>

  {#each levels as group (group.level)}
    <div class="level-head">
      <span class="badge l{group.level}">{group.level}</span>
      <div>
        <h2>{group.info.name}</h2>
        <p class="muted">{group.info.description}</p>
      </div>
    </div>
    <div class="list">
      {#each group.items as song (song.id)}
        {@const chords = chordsOf(song)}
        <a class="card song" href={href({ name: 'song', id: song.id })}>
          <h3>{song.title}</h3>
          <div class="meta">
            <span class="chip">{song.timeSignature[0]}/{song.timeSignature[1]}</span>
            <span class="chip">{song.tempo} BPM</span>
            <span class="chip">{chords.length} chord{chords.length === 1 ? '' : 's'}</span>
          </div>
          <div class="chords" aria-label="Chords">
            {#each chords as c (c)}<span class="chord">{c}</span>{/each}
          </div>
          <p class="muted desc"><RichText text={song.description} plain /></p>
        </a>
      {/each}
    </div>
  {/each}

  <div class="level-head warm">
    <span class="badge">↻</span>
    <div>
      <h2>Warm-ups</h2>
      <p class="muted">Short technical exercises — one of them is in your daily plan.</p>
    </div>
  </div>
  <div class="list">
    {#each warmups as w (w.id)}
      <a class="card song" href={href({ name: 'song', id: w.id })}>
        <h3>{w.title.replace(/^Warm-up:\s*/, '')}</h3>
        <p class="muted desc"><RichText text={w.description} plain /></p>
      </a>
    {/each}
  </div>
</section>

<style>
  .intro {
    max-width: 60ch;
    margin-top: -0.25rem;
  }

  .level-head {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    margin: 1.75rem 0 0.75rem;
  }

  .level-head h2 {
    font-size: 1.15rem;
    margin: 0;
  }

  .level-head p {
    margin: 0.1rem 0 0;
    font-size: 0.9rem;
  }

  .badge {
    display: grid;
    place-items: center;
    flex: none;
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 10px;
    background: var(--surface-2);
    color: var(--muted);
    font-weight: 800;
    font-size: 1.1rem;
  }

  /* Warmer colour the harder the level. */
  .badge.l1 {
    background: #e2f2e7;
    color: #2f8a57;
  }
  .badge.l2 {
    background: #fbf0d0;
    color: #9a6b00;
  }
  .badge.l3 {
    background: #fbe3d4;
    color: #c8551f;
  }
  .badge.l4 {
    background: #f6dbdb;
    color: #b3302f;
  }

  @media (prefers-color-scheme: dark) {
    .badge.l1 {
      background: #1d3326;
      color: #6fd39a;
    }
    .badge.l2 {
      background: #3a3016;
      color: #f2cf6b;
    }
    .badge.l3 {
      background: #3d2518;
      color: #f39a66;
    }
    .badge.l4 {
      background: #3d1c1c;
      color: #f08a8a;
    }
  }

  .list {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }

  .song {
    display: block;
    color: inherit;
    text-decoration: none;
    transition: border-color 0.15s;
  }

  .song:hover {
    border-color: var(--accent);
  }

  h3 {
    font-size: 1.1rem;
    margin-bottom: 0.4rem;
  }

  .meta,
  .chords {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .chords {
    margin-top: 0.5rem;
  }

  .chord {
    padding: 0.05rem 0.5rem;
    border-radius: 6px;
    border: 1.5px solid var(--accent);
    color: var(--accent);
    font-weight: 700;
    font-size: 0.85rem;
  }

  .desc {
    margin: 0.6rem 0 0;
    font-size: 0.9rem;
  }
</style>

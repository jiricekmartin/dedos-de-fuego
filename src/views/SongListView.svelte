<script lang="ts">
  import { songs, warmups } from '../data/songs';
  import { href } from '../lib/router.svelte';
  import RichText from '../components/RichText.svelte';
</script>

<section>
  <h1>Songs</h1>
  <div class="list">
    {#each songs as song (song.id)}
      <a class="card song" href={href({ name: 'song', id: song.id })}>
        <h2>{song.title}</h2>
        <div class="meta">
          <span class="chip">{song.level}</span>
          <span class="chip">{song.timeSignature[0]}/{song.timeSignature[1]}</span>
          <span class="chip">{song.tempo} BPM</span>
          <span class="chip">
            {[...new Set(song.measures.map((m) => m.chord).filter(Boolean))].join(' · ')}
          </span>
        </div>
        <p class="muted"><RichText text={song.description} plain /></p>
      </a>
    {/each}
  </div>

  <h2 class="section">Warm-ups</h2>
  <div class="list">
    {#each warmups as w (w.id)}
      <a class="card song" href={href({ name: 'song', id: w.id })}>
        <h3>{w.title.replace(/^Warm-up:\s*/, '')}</h3>
        <p class="muted"><RichText text={w.description} plain /></p>
      </a>
    {/each}
  </div>
</section>

<style>
  .list {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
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

  h2 {
    font-size: 1.2rem;
  }

  h2.section {
    margin-top: 2rem;
    color: var(--muted);
  }

  h3 {
    font-size: 1.05rem;
    margin-bottom: 0.3rem;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  p {
    margin-bottom: 0;
    font-size: 0.92rem;
  }
</style>

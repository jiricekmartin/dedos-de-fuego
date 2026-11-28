<script lang="ts">
  import type { RightFinger } from '../types/song';
  import { RIGHT_FINGER_NAMES, RIGHT_FINGER_ORIGIN } from '../lib/music';

  const rh: RightFinger[] = ['p', 'i', 'm', 'a'];
</script>

<details class="legend">
  <summary>How to read the tab</summary>
  <div class="grid">
    <div>
      <h3>Right hand (plucks)</h3>
      <ul>
        {#each rh as f (f)}
          <li>
            <span class="letter rh-{f}">{f}</span>
            {RIGHT_FINGER_NAMES[f]} <span class="muted">({RIGHT_FINGER_ORIGIN[f]})</span>
          </li>
        {/each}
      </ul>
    </div>
    <div>
      <h3>Left hand (presses)</h3>
      <ul>
        <li><span class="num">1</span> index</li>
        <li><span class="num">2</span> middle</li>
        <li><span class="num">3</span> ring</li>
        <li><span class="num">4</span> little finger</li>
        <li><span class="num">0</span> open string — no finger</li>
      </ul>
    </div>
    <div>
      <h3>On each note</h3>
      <svg viewBox="0 0 120 44" width="120" height="44" aria-hidden="true">
        <line x1="0" x2="120" y1="26" y2="26" stroke="var(--string)" />
        <rect x="51" y="18" width="18" height="16" fill="var(--surface)" />
        <text x="60" y="31" text-anchor="middle" font-family="var(--mono)" font-weight="700" font-size="14" fill="var(--text)">2</text>
        <text x="70" y="33" font-size="10" font-weight="800" font-style="italic" fill="var(--rh-i)">i</text>
        <text x="50" y="23" text-anchor="end" font-size="9" font-weight="700" fill="var(--muted)">3</text>
        <text x="4" y="10" font-size="9" fill="var(--muted)">LH finger</text>
        <text x="78" y="44" font-size="9" fill="var(--muted)">RH finger</text>
      </svg>
      <p class="muted small">
        The big number is the fret. Top line = thinnest string (high e). Notes joined by an orange
        bracket are plucked together. Counting (1 &amp; 2 &amp; 3 &amp;) is written under each note.
      </p>
    </div>
  </div>
</details>

<style>
  .legend {
    margin-bottom: 0.75rem;
  }

  summary {
    cursor: pointer;
    font-weight: 600;
    color: var(--accent);
    padding: 0.25rem 0;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
    padding-top: 0.5rem;
  }

  h3 {
    font-size: 0.9rem;
    margin-bottom: 0.4rem;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.25rem;
    font-size: 0.92rem;
  }

  .letter,
  .num {
    display: inline-grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    margin-right: 0.35rem;
    border-radius: 999px;
    font-weight: 800;
    font-size: 0.85rem;
  }

  .letter {
    color: #fff;
    font-style: italic;
  }

  .num {
    background: var(--surface-2);
    color: var(--muted);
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

  .small {
    font-size: 0.82rem;
    margin: 0.25rem 0 0;
  }
</style>

<script lang="ts">
  import { onMount } from 'svelte';
  import { songs, warmups } from '../data/songs';
  import { glossaryList } from '../data/glossary';
  import { href } from '../lib/router.svelte';
  import { progress, dateKey, addDays, dayNumber, TASKS, type TaskId } from '../storage/progress.svelte';
  import RichText from '../components/RichText.svelte';
  import type { Level } from '../types/song';
  import { LEVELS } from '../data/songs/levels';
  import { settings } from '../storage/settings.svelte';

  // Re-evaluate "today" when the app comes back to the foreground (e.g. the next morning).
  let today = $state(dateKey());
  onMount(() => {
    const refresh = () => (today = dateKey());
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  });

  const dayNo = $derived(dayNumber(today));

  // ---- Today's content rotates by date ----
  const warmup = $derived(warmups[dayNo % warmups.length]);
  /** Pieces at the level you chose; the daily plan rotates through them. */
  const levelSongs = $derived.by(() => {
    const atLevel = songs.filter((s) => s.level === settings.practiceLevel);
    return atLevel.length ? atLevel : songs;
  });
  const piece = $derived(levelSongs[dayNo % levelSongs.length]);
  const levelOptions = ([1, 2, 3, 4] as Level[]).filter((l) => songs.some((s) => s.level === l));

  /** Two-measure chunks to loop, then one day of playing the whole piece. */
  const focus = $derived.by(() => {
    const count = piece.measures.length;
    const chunks: ({ from: number; to: number } | null)[] = [];
    for (let m = 1; m <= count; m += 2) chunks.push({ from: m, to: Math.min(count, m + 1) });
    chunks.push(null);
    return chunks[dayNo % chunks.length];
  });

  const reviewTerms = $derived(
    [0, 1, 2].map((k) => glossaryList[(dayNo * 3 + k) % glossaryList.length]),
  );
  let revealed = $state<Record<string, boolean>>({});

  // ---- Progress ----
  const doneCount = $derived(TASKS.filter((t) => progress.isDone(t, today)).length);
  const complete = $derived(progress.isComplete(today));
  const streak = $derived(progress.streak(today));
  const best = $derived(Math.max(progress.bestStreak(), streak));
  const totalDays = $derived(progress.totalDays());

  const week = $derived(
    Array.from({ length: 7 }, (_, i) => {
      const key = addDays(today, i - 6);
      const [y, m, d] = key.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return {
        key,
        label: date.toLocaleDateString('en', { weekday: 'narrow' }),
        complete: progress.isComplete(key),
        partial: TASKS.some((t) => progress.isDone(t, key)),
        isToday: key === today,
      };
    }),
  );

  const todayLabel = $derived.by(() => {
    const [y, m, d] = today.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });
  });

  const tasks: { id: TaskId; title: string; minutes: number }[] = [
    { id: 'warmup', title: 'Warm-up', minutes: 5 },
    { id: 'song', title: 'Piece', minutes: 10 },
    { id: 'review', title: 'Review', minutes: 5 },
  ];
</script>

<section>
  <header class="head">
    <div>
      <h1>Today's practice</h1>
      <p class="muted date">{todayLabel} · about 20 minutes</p>
    </div>
  </header>

  <div class="card streak" class:complete>
    <div class="flame" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="44" height="44">
        <path d="M32 6c7 10 16 16 16 30a16 16 0 0 1-32 0c0-8 4-13 8-17 1 6 3 8 6 9-1-9 0-15 2-22z" fill="var(--accent)" opacity={streak ? 1 : 0.3} />
        <path d="M32 30c3 4 7 8 7 13a7 7 0 0 1-14 0c0-4 3-8 7-13z" fill="#f6c453" opacity={streak ? 1 : 0.3} />
      </svg>
    </div>
    <div class="streak-text">
      <div class="streak-num"><strong>{streak}</strong> day{streak === 1 ? '' : 's'} in a row</div>
      <div class="muted small">Best: {best} · Total practice days: {totalDays}</div>
    </div>
    <ol class="week" aria-label="Last 7 days">
      {#each week as day (day.key)}
        <li
          class:complete={day.complete}
          class:partial={!day.complete && day.partial}
          class:today={day.isToday}
          title="{day.key}{day.complete ? ' — done' : ''}"
        >
          <span class="dot"></span>
          <span class="lbl">{day.label}</span>
        </li>
      {/each}
    </ol>
  </div>

  <div class="progress-line" aria-label="{doneCount} of {TASKS.length} tasks done">
    <div class="bar"><div class="fill" style="width:{(doneCount / TASKS.length) * 100}%"></div></div>
    <span class="muted small">{doneCount}/{TASKS.length}</span>
  </div>

  {#if complete}
    <div class="card done-banner" role="status">
      <strong>Great work — today is done!</strong>
      Your streak is now {streak} day{streak === 1 ? '' : 's'}. Come back tomorrow to keep it going.
    </div>
  {:else if !streak}
    <p class="muted small hint">Finish all three parts to start a streak. A day counts once every part is ticked.</p>
  {/if}

  <ol class="tasks">
    {#each tasks as task, i (task.id)}
      {@const done = progress.isDone(task.id, today)}
      <li class="card task" class:done>
        <div class="task-head">
          <span class="num">{i + 1}</span>
          <div class="task-title">
            <h2>{task.title}</h2>
            <span class="muted small">~{task.minutes} min</span>
          </div>
          <button
            class="btn check"
            class:primary={done}
            aria-pressed={done}
            onclick={() => progress.toggle(task.id, today)}
          >
            {done ? '✓ Done' : 'Mark done'}
          </button>
        </div>

        {#if task.id === 'warmup'}
          <h3>{warmup.title.replace(/^Warm-up:\s*/, '')}</h3>
          <p><RichText text={warmup.description} /></p>
          <a class="btn" href={href({ name: 'song', id: warmup.id })}>Open exercise →</a>
        {:else if task.id === 'song'}
          <label class="level-pick">
            <span class="muted small">Your level</span>
            <select
              value={settings.practiceLevel}
              onchange={(ev) => (settings.practiceLevel = Number(ev.currentTarget.value) as Level)}
            >
              {#each levelOptions as l (l)}
                <option value={l}>Level {l} · {LEVELS[l].name}</option>
              {/each}
            </select>
          </label>
          <h3>{piece.title}</h3>
          {#if focus}
            <p>
              Focus on <strong>measures {focus.from}–{focus.to}</strong>. Loop them slowly until they feel
              easy, then raise the <RichText text="[[tempo]] by 5 [[bpm|BPM]]" />. Finish by playing the whole
              piece once.
            </p>
          {:else}
            <p>
              Play the <strong>whole piece</strong> from start to finish without stopping — even if you
              make a mistake, keep the <RichText text="[[beat]]" /> going.
            </p>
          {/if}
          <a class="btn" href={href({ name: 'song', id: piece.id, loop: focus ?? undefined })}>
            {focus ? `Practise measures ${focus.from}–${focus.to} →` : 'Play the piece →'}
          </a>
        {:else}
          <p>Do you remember these words? Say the meaning out loud, then check.</p>
          <ul class="review">
            {#each reviewTerms as entry (entry.key)}
              <li>
                <button
                  class="flash"
                  class:open={revealed[entry.key]}
                  aria-expanded={!!revealed[entry.key]}
                  onclick={() => (revealed[entry.key] = !revealed[entry.key])}
                >
                  <span class="term-name">{entry.term}</span>
                  <span class="muted small">{revealed[entry.key] ? 'hide' : 'show'}</span>
                </button>
                {#if revealed[entry.key]}
                  <p class="answer"><RichText text={entry.short} /></p>
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ol>
</section>

<style>
  .date {
    margin-top: -0.25rem;
  }

  .small {
    font-size: 0.85rem;
  }

  .streak {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1rem;
    margin-bottom: 1rem;
  }

  .streak.complete {
    border-color: var(--accent);
  }

  .streak-text {
    flex: 1 1 160px;
  }

  .streak-num {
    font-size: 1.15rem;
  }

  .streak-num strong {
    font-size: 1.8rem;
    color: var(--accent);
  }

  .week {
    display: flex;
    gap: 0.4rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .week li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.75rem;
    color: var(--muted);
  }

  .week .dot {
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 999px;
    border: 2px solid var(--border);
  }

  .week li.partial .dot {
    border-color: var(--accent);
    background: var(--accent-soft);
  }

  .week li.complete .dot {
    border-color: var(--accent);
    background: var(--accent);
  }

  .week li.today .lbl {
    color: var(--text);
    font-weight: 800;
  }

  .progress-line {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 0.75rem;
  }

  .bar {
    flex: 1;
    height: 8px;
    border-radius: 999px;
    background: var(--surface-2);
    overflow: hidden;
  }

  .fill {
    height: 100%;
    background: var(--accent);
    transition: width 0.25s ease;
  }

  .done-banner {
    margin-bottom: 1rem;
    border-color: var(--good);
    background: color-mix(in srgb, var(--good) 12%, var(--surface));
  }

  .hint {
    margin-top: 0;
  }

  .tasks {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1rem;
  }

  .task.done {
    opacity: 0.8;
  }

  .task-head {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
  }

  .num {
    display: grid;
    place-items: center;
    flex: none;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    background: var(--surface-2);
    font-weight: 800;
  }

  .task.done .num {
    background: var(--good);
    color: #fff;
  }

  .task-title {
    flex: 1;
    min-width: 0;
  }

  .task-title h2 {
    font-size: 1.15rem;
    margin: 0;
  }

  .check {
    flex: none;
  }

  h3 {
    font-size: 1rem;
    margin: 0.25rem 0;
  }

  p {
    margin: 0 0 0.75rem;
  }

  .level-pick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .level-pick select {
    min-height: 36px;
    padding: 0 0.5rem;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  .review {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }

  .flash {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    min-height: 44px;
    padding: 0.5rem 0.85rem;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface-2);
    cursor: pointer;
    text-align: left;
  }

  .flash.open {
    border-color: var(--term);
  }

  .term-name {
    font-weight: 700;
    color: var(--term);
  }

  .answer {
    margin: 0.4rem 0.25rem 0.25rem;
    font-size: 0.95rem;
  }
</style>

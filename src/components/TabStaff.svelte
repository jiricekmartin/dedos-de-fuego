<script lang="ts">
  /**
   * Six-line guitar tablature drawn as SVG.
   * Top line = string 1 (high e), bottom line = string 6 (low E).
   * Each note shows its fret number, the right-hand finger (p/i/m/a, coloured)
   * and the left-hand finger (1–4, small grey number).
   * Measures wrap onto new rows to fit the available width.
   */
  import type { Position, Song, StringNumber } from '../types/song';
  import { STRINGS, STRING_LABELS, countLabel, durationBeats } from '../lib/music';

  let {
    song,
    active,
    loop = null,
    showRh = true,
    showLh = true,
    follow = false,
    onselect,
    onselectmeasure,
  }: {
    song: Song;
    active: Position | null;
    /** Keep the active note scrolled into view (during playback). */
    follow?: boolean;
    /** Inclusive measure range highlighted as the practice loop. */
    loop?: { from: number; to: number } | null;
    showRh?: boolean;
    showLh?: boolean;
    onselect?: (pos: Position) => void;
    onselectmeasure?: (m: number) => void;
  } = $props();

  // Geometry (px)
  const COL = 42; // width of one eighth-note column
  const PAD_L = 14; // space after a barline before the first note
  const PAD_R = 8; // space before the closing barline
  const GUTTER = 26; // string names on the left
  const LINE = 18; // distance between strings
  const TOP = 44; // room for measure numbers and chord names
  const STAFF_H = LINE * 5;
  const BOTTOM = 52; // room for rhythm stems and counting
  const ROW_H = TOP + STAFF_H + BOTTOM;
  const STEM_TOP = TOP + STAFF_H + 8;
  const STEM_BOTTOM = STEM_TOP + 18;
  const COUNT_Y = STEM_BOTTOM + 18;

  let width = $state(800);
  let container: HTMLDivElement;

  // When the user scrolls by hand, stop following the cursor for a while
  // so they can freely move around the page during playback.
  const MANUAL_SCROLL_PAUSE_MS = 4000;
  let lastManualScroll = 0;
  const markManual = () => (lastManualScroll = performance.now());
  $effect(() => {
    const opts = { passive: true } as const;
    window.addEventListener('wheel', markManual, opts);
    window.addEventListener('touchmove', markManual, opts);
    return () => {
      window.removeEventListener('wheel', markManual);
      window.removeEventListener('touchmove', markManual);
    };
  });

  /**
   * Part of the viewport where the tab is really visible: below every sticky or
   * fixed element that covers it from the top (top bar, the fretboard panel
   * pinned on phones) and above the ones covering it from the bottom (play bar).
   */
  function visibleBand(): { top: number; bottom: number } {
    const box = container.getBoundingClientRect();
    let top = 0;
    let bottom = window.innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>('[data-overlay]')) {
      const pos = getComputedStyle(el).position;
      if (pos !== 'sticky' && pos !== 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.height === 0 || r.right <= box.left || r.left >= box.right) continue; // not over the tab
      if (r.top < window.innerHeight / 2) top = Math.max(top, r.bottom);
      else bottom = Math.min(bottom, r.top);
    }
    return { top, bottom };
  }

  // While playing, scroll so the current row stays visible (important on phones).
  $effect(() => {
    if (!follow || !active) return;
    if (performance.now() - lastManualScroll < MANUAL_SCROLL_PAUSE_MS) return;
    const el = container?.querySelector('.event.active');
    const row = el?.closest('svg');
    if (!row) return;
    const r = row.getBoundingClientRect();
    const band = visibleBand();
    const MARGIN = 8;
    if (r.top < band.top + MARGIN || r.bottom > band.bottom - MARGIN) {
      // Put the row just below whatever covers the top of the screen. An instant jump
      // (not smooth) so a scroll still in progress can never leave the row covered.
      window.scrollBy({ top: r.top - band.top - MARGIN, behavior: 'instant' });
    }
  });

  type LaidEvent = {
    e: number;
    x: number; // note centre, relative to measure start
    w: number;
    start: number; // beat offset in the measure
    duration: string;
  };
  type LaidMeasure = { m: number; w: number; events: LaidEvent[]; beams: [number, number][] };

  const y = (s: StringNumber) => TOP + (s - 1) * LINE;

  const measures = $derived(
    song.measures.map((measure, m): LaidMeasure => {
      let x = PAD_L;
      let start = 0;
      const events = measure.events.map((ev, e) => {
        const beats = durationBeats(ev.duration);
        // Longer notes get more room, so the tab roughly shows rhythm by spacing.
        const w = COL * Math.min(3, Math.max(1, beats * 2));
        const laid = { e, x: x + COL / 2, w, start, duration: ev.duration };
        x += w;
        start += beats;
        return laid;
      });

      // Beam together consecutive eighth/sixteenth notes that fall inside the same beat.
      const beams: [number, number][] = [];
      let group: LaidEvent[] = [];
      const flush = () => {
        if (group.length > 1) beams.push([group[0].x, group[group.length - 1].x]);
        group = [];
      };
      for (const ev of events) {
        const short = ev.duration.startsWith('e') || ev.duration.startsWith('s');
        if (!short) {
          flush();
          continue;
        }
        if (group.length && Math.floor(group[0].start + 1e-6) !== Math.floor(ev.start + 1e-6)) flush();
        group.push(ev);
      }
      flush();

      return { m, w: x + PAD_R, events, beams };
    }),
  );

  /** Greedily pack measures into rows that fit the container width. */
  const rows = $derived.by(() => {
    const avail = Math.max(width, 300) - GUTTER - 2;
    const out: LaidMeasure[][] = [];
    let row: LaidMeasure[] = [];
    let used = 0;
    for (const lm of measures) {
      if (row.length && used + lm.w > avail) {
        out.push(row);
        row = [];
        used = 0;
      }
      row.push(lm);
      used += lm.w;
    }
    if (row.length) out.push(row);
    return out;
  });

  function rowOffsets(row: LaidMeasure[]): number[] {
    const offsets: number[] = [];
    let x = GUTTER;
    for (const lm of row) {
      offsets.push(x);
      x += lm.w;
    }
    return offsets;
  }

  const isActive = (m: number, e: number) => active?.m === m && active?.e === e;
  const inLoop = (m: number) => !!loop && m >= loop.from && m <= loop.to;

  function keyActivate(ev: KeyboardEvent, fn: () => void) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      fn();
    }
  }
</script>

<div class="tab" bind:clientWidth={width} bind:this={container}>
  {#each rows as row, r (r)}
    {@const offsets = rowOffsets(row)}
    {@const rowW = offsets[offsets.length - 1] + row[row.length - 1].w + 2}
    <svg
      width={rowW}
      height={ROW_H}
      viewBox="0 0 {rowW} {ROW_H}"
      role="group"
      aria-label="Tablature, measures {row[0].m + 1}–{row[row.length - 1].m + 1}"
    >
      <!-- Loop background -->
      {#each row as lm, i (lm.m)}
        {#if inLoop(lm.m)}
          <rect class="loop-bg" x={offsets[i]} y={TOP - 30} width={lm.w} height={ROW_H - TOP + 26} rx="6" />
        {/if}
      {/each}

      <!-- String names -->
      {#each STRINGS as s (s)}
        <text class="string-label" x={GUTTER - 10} y={y(s) + 4} text-anchor="middle">{STRING_LABELS[s]}</text>
      {/each}

      <!-- Strings -->
      {#each STRINGS as s (s)}
        <line class="string" x1={GUTTER} x2={rowW - 2} y1={y(s)} y2={y(s)} />
      {/each}

      {#each row as lm, i (lm.m)}
        {@const mx = offsets[i]}
        {@const measure = song.measures[lm.m]}

        <!-- Barlines -->
        <line class="bar" x1={mx} x2={mx} y1={TOP} y2={TOP + STAFF_H} />
        {#if lm.m === song.measures.length - 1}
          <line class="bar" x1={mx + lm.w - 5} x2={mx + lm.w - 5} y1={TOP} y2={TOP + STAFF_H} />
          <line class="bar final" x1={mx + lm.w} x2={mx + lm.w} y1={TOP} y2={TOP + STAFF_H} />
        {:else}
          <line class="bar" x1={mx + lm.w} x2={mx + lm.w} y1={TOP} y2={TOP + STAFF_H} />
        {/if}

        <!-- Measure number + chord name (click = select the measure) -->
        <g
          class="measure-head"
          role="button"
          tabindex="0"
          aria-label="Measure {lm.m + 1}{measure.chord ? `, chord ${measure.chord}` : ''}"
          onclick={() => onselectmeasure?.(lm.m)}
          onkeydown={(ev) => keyActivate(ev, () => onselectmeasure?.(lm.m))}
        >
          <rect x={mx} y={2} width={lm.w} height={TOP - 6} fill="transparent" />
          <text class="measure-num" x={mx + 4} y={TOP - 8}>{lm.m + 1}</text>
          {#if measure.chord}
            <text class="chord-name" x={mx + PAD_L + 6} y={20}>{measure.chord}</text>
          {/if}
        </g>

        {#each lm.events as le (le.e)}
          {@const ev = measure.events[le.e]}
          {@const cx = mx + le.x}
          {@const act = isActive(lm.m, le.e)}

          <g
            class="event"
            class:active={act}
            role="button"
            tabindex="-1"
            aria-label="Measure {lm.m + 1}, note {le.e + 1}"
            onclick={() => onselect?.({ m: lm.m, e: le.e })}
            onkeydown={(kev) => keyActivate(kev, () => onselect?.({ m: lm.m, e: le.e }))}
          >
            <rect class="hit" x={cx - COL / 2 + 2} y={TOP - 10} width={COL - 4} height={STAFF_H + BOTTOM} rx="6" />

            {#if ev.notes.length > 1}
              <!-- Notes plucked together: a bracket shows they form one chord -->
              {@const ss = ev.notes.map((n) => n.string)}
              <line
                class="together"
                x1={cx - 15}
                x2={cx - 15}
                y1={y(Math.min(...ss) as StringNumber) - 6}
                y2={y(Math.max(...ss) as StringNumber) + 6}
              />
            {/if}

            {#each ev.notes as note (note.string)}
              {@const ny = y(note.string)}
              <rect class="mask" x={cx - 9} y={ny - 8} width="18" height="16" rx="3" />
              <text class="fret rh-{note.rh}" x={cx} y={ny + 5} text-anchor="middle">{note.fret}</text>
              {#if showRh}
                <text class="rh rh-{note.rh}" x={cx + 10} y={ny + 7}>{note.rh}</text>
              {/if}
              {#if showLh && note.lh}
                <text class="lh" x={cx - 10} y={ny - 3} text-anchor="end">{note.lh}</text>
              {/if}
            {/each}

            <!-- Rhythm: stems under the staff, beams for eighth notes -->
            {#if !ev.duration.startsWith('w')}
              <line
                class="stem"
                x1={cx}
                x2={cx}
                y1={STEM_TOP}
                y2={ev.duration.startsWith('h') ? STEM_TOP + 10 : STEM_BOTTOM}
              />
            {/if}
            {#if ev.duration.endsWith('.')}
              <circle class="dot" cx={cx + 5} cy={STEM_BOTTOM - 4} r="1.8" />
            {/if}
            <text class="count" x={cx} y={COUNT_Y} text-anchor="middle">{countLabel(le.start)}</text>
          </g>
        {/each}

        {#each lm.beams as [x1, x2], b (b)}
          <line class="beam" x1={mx + x1} x2={mx + x2} y1={STEM_BOTTOM} y2={STEM_BOTTOM} />
        {/each}
        {#each lm.events as le (le.e)}
          {@const d = measure.events[le.e].duration}
          {#if (d.startsWith('e') || d.startsWith('s')) && !lm.beams.some(([a, b]) => le.x >= a && le.x <= b)}
            <path class="flag" d="M{mx + le.x} {STEM_BOTTOM} q 6 -3 7 -10" />
          {/if}
        {/each}
      {/each}
    </svg>
  {/each}
</div>

<style>
  .tab {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  svg {
    display: block;
    margin-bottom: 0.25rem;
    font-family: var(--mono);
    user-select: none;
  }

  .string {
    stroke: var(--string);
    stroke-width: 1;
  }

  .string-label {
    fill: var(--muted);
    font-size: 12px;
    font-weight: 600;
  }

  .bar {
    stroke: var(--text);
    stroke-width: 1.2;
  }

  .bar.final {
    stroke-width: 4;
  }

  .loop-bg {
    fill: var(--accent-soft);
    opacity: 0.55;
  }

  .measure-head {
    cursor: pointer;
    outline: none;
  }

  .measure-head:focus-visible .measure-num,
  .measure-head:hover .measure-num {
    fill: var(--accent);
  }

  .measure-num {
    fill: var(--muted);
    font-size: 10px;
  }

  .chord-name {
    fill: var(--accent);
    font-family: var(--font);
    font-size: 17px;
    font-weight: 800;
  }

  .measure-head:hover .chord-name {
    text-decoration: underline;
  }

  .event {
    cursor: pointer;
    outline: none;
  }

  .hit {
    fill: transparent;
  }

  .event:hover .hit {
    fill: var(--surface-2);
  }

  .event.active .hit {
    fill: var(--note-active);
    opacity: 0.28;
  }

  .mask {
    fill: var(--surface);
  }

  .fret {
    font-size: 14px;
    font-weight: 700;
    fill: var(--text);
  }

  .event.active .fret {
    font-size: 16px;
  }

  .rh {
    font-family: var(--font);
    font-size: 10px;
    font-weight: 800;
    font-style: italic;
  }

  .rh.rh-p {
    fill: var(--rh-p);
  }
  .rh.rh-i {
    fill: var(--rh-i);
  }
  .rh.rh-m {
    fill: var(--rh-m);
  }
  .rh.rh-a {
    fill: var(--rh-a);
  }

  .lh {
    font-family: var(--font);
    font-size: 9px;
    font-weight: 700;
    fill: var(--muted);
  }

  .together {
    stroke: var(--accent);
    stroke-width: 2;
    stroke-linecap: round;
  }

  .stem,
  .beam,
  .flag {
    stroke: var(--text);
    fill: none;
  }

  .stem {
    stroke-width: 1.2;
  }

  .beam {
    stroke-width: 3.5;
  }

  .flag {
    stroke-width: 1.5;
  }

  .dot {
    fill: var(--text);
  }

  .count {
    font-family: var(--font);
    font-size: 11px;
    fill: var(--muted);
  }

  .event.active .count {
    fill: var(--text);
    font-weight: 700;
  }
</style>

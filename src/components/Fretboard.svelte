<script lang="ts">
  /**
   * Horizontal fretboard seen from the player's point of view,
   * oriented like the tab: string 1 (high e) on top, string 6 (low E) at the bottom.
   *
   * - Hollow circles: the chord shape the left hand is holding.
   * - Filled circles: the note(s) sounding right now, coloured by right-hand finger,
   *   with the left-hand finger number inside.
   * - Badges on the right: which right-hand finger plucks each sounding string.
   */
  import type { ChordShape, Note, StringNumber } from '../types/song';
  import { STRINGS, STRING_LABELS } from '../lib/music';

  let {
    chord,
    notes = [],
    frets = 5,
    diagram = false,
    compact = false,
  }: {
    chord?: ChordShape;
    notes?: Note[];
    frets?: number;
    /**
     * Chord-diagram mode: the chord shape is drawn with solid dots and the
     * right-hand badge column is left out. Used for chord cards and the
     * next-chord preview so every chord picture has the same orientation.
     */
    diagram?: boolean;
    /** Flatter board (strings closer together) for small screens. */
    compact?: boolean;
  } = $props();

  const FW = 54; // fret width
  const NUT_X = 48;
  const OPEN_X = 32;
  const LABEL_X = 10;

  // In compact mode the strings sit closer together, so the board takes ~25 % less height.
  const k = $derived(compact ? 0.78 : 1);
  const LS = $derived(22 * k); // string spacing
  const TOP = $derived(14 * k);
  const R_DOT = $derived(9 * k); // chord-shape dot
  const R_NOTE = $derived(10 * k); // sounding note
  const R_OPEN = $derived(6 * k);

  const boardRight = $derived(NUT_X + frets * FW);
  const W = $derived(boardRight + (diagram ? 8 : 40));
  const H = $derived(TOP + LS * 5 + (compact ? 24 : 34));

  const y = (s: StringNumber) => TOP + (s - 1) * LS;
  const fx = (fret: number) => (fret === 0 ? OPEN_X : NUT_X + (fret - 0.5) * FW);

  const markers = $derived([3, 5, 7, 9, 12].filter((f) => f <= frets));
  const sounding = $derived(new Set(notes.map((n) => n.string)));
</script>

<svg
  viewBox="0 0 {W} {H}"
  class:diagram
  class:compact
  role="img"
  aria-label={diagram && chord
    ? `${chord.fullName} chord shape`
    : 'Fretboard showing the current notes and chord shape'}
>
  <!-- Wood -->
  <rect class="wood" x={NUT_X} y={TOP - 8} width={frets * FW} height={LS * 5 + 16} rx="3" />

  <!-- Inlay markers -->
  {#each markers as f (f)}
    {#if f === 12}
      <circle class="inlay" cx={fx(f)} cy={y(2) + LS / 2} r="4" />
      <circle class="inlay" cx={fx(f)} cy={y(4) + LS / 2} r="4" />
    {:else}
      <circle class="inlay" cx={fx(f)} cy={y(3) + LS / 2} r="4.5" />
    {/if}
  {/each}

  <!-- Frets -->
  {#each Array.from({ length: frets }, (_, i) => i + 1) as f (f)}
    <line class="fret" x1={NUT_X + f * FW} x2={NUT_X + f * FW} y1={TOP - 8} y2={TOP + LS * 5 + 8} />
    <text class="fret-num" x={fx(f)} y={H - 6} text-anchor="middle">{f}</text>
  {/each}

  <!-- Nut -->
  <line class="nut" x1={NUT_X} x2={NUT_X} y1={TOP - 8} y2={TOP + LS * 5 + 8} />

  <!-- Strings -->
  {#each STRINGS as s (s)}
    <text class="label" x={LABEL_X} y={y(s) + 4} text-anchor="middle">{STRING_LABELS[s]}</text>
    <line
      class="string"
      class:sounding={sounding.has(s)}
      x1={NUT_X}
      x2={boardRight}
      y1={y(s)}
      y2={y(s)}
      stroke-width={0.8 + (s - 1) * 0.35}
    />
  {/each}

  <!-- Chord shape -->
  {#if chord}
    {#each STRINGS as s (s)}
      {@const pos = chord.positions[s]}
      {#if !pos}
        <text class="mute" x={OPEN_X} y={y(s) + 4} text-anchor="middle">×</text>
      {:else if pos.fret === 0}
        <circle class="shape open" cx={OPEN_X} cy={y(s)} r={R_OPEN} />
      {:else}
        <circle class="shape" cx={fx(pos.fret)} cy={y(s)} r={R_DOT} />
        <text class="shape-finger" x={fx(pos.fret)} y={y(s) + 4} text-anchor="middle">{pos.finger}</text>
      {/if}
    {/each}
  {/if}

  <!-- Sounding notes -->
  {#each notes as note (note.string)}
    <circle
      class="note rh-{note.rh}"
      cx={fx(note.fret)}
      cy={y(note.string)}
      r={note.fret === 0 ? R_OPEN + 1 : R_NOTE}
    />
    {#if note.fret > 0 && note.lh}
      <text class="note-finger" x={fx(note.fret)} y={y(note.string) + 4} text-anchor="middle">{note.lh}</text>
    {/if}
    <circle class="badge rh-{note.rh}" cx={boardRight + 20} cy={y(note.string)} r={R_DOT} />
    <text class="badge-text" x={boardRight + 20} y={y(note.string) + 4} text-anchor="middle">{note.rh}</text>
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: auto;
    font-family: var(--font);
  }

  .wood {
    fill: var(--fretboard);
  }

  .inlay {
    fill: var(--fret);
    opacity: 0.6;
  }

  .fret {
    stroke: var(--fret);
    stroke-width: 2;
  }

  .nut {
    stroke: var(--text);
    stroke-width: 5;
  }

  .fret-num {
    fill: var(--muted);
    font-size: 11px;
  }

  .label {
    fill: var(--muted);
    font-size: 12px;
    font-weight: 700;
  }

  .string {
    stroke: var(--string);
  }

  .string.sounding {
    stroke: var(--note-active);
  }

  .mute {
    fill: var(--muted);
    font-size: 15px;
    font-weight: 700;
  }

  .shape {
    fill: var(--surface);
    stroke: var(--muted);
    stroke-width: 1.5;
    stroke-dasharray: 3 2;
  }

  .shape.open {
    fill: none;
  }

  /* Diagram mode: solid, easy-to-read finger dots. */
  .diagram .shape {
    fill: var(--accent);
    stroke: none;
    stroke-dasharray: none;
  }

  .diagram .shape.open {
    fill: none;
    stroke: var(--text);
    stroke-width: 1.6;
  }

  .diagram .shape-finger {
    fill: var(--accent-text);
    font-size: 12px;
    font-weight: 800;
  }

  .shape-finger {
    fill: var(--muted);
    font-size: 11px;
    font-weight: 700;
  }

  .note {
    stroke: var(--surface);
    stroke-width: 2;
    transition: cx 0.08s ease-out;
  }

  .note-finger,
  .badge-text {
    fill: #fff;
    font-size: 12px;
    font-weight: 800;
    pointer-events: none;
  }

  .badge-text {
    font-style: italic;
  }

  /* Compact: smaller labels so they still fit between the closer strings. */
  .compact .label,
  .compact .note-finger,
  .compact .badge-text,
  .compact .shape-finger {
    font-size: 10px;
  }

  .compact .fret-num {
    font-size: 10px;
  }

  .rh-p {
    fill: var(--rh-p);
  }
  .rh-i {
    fill: var(--rh-i);
  }
  .rh-m {
    fill: var(--rh-m);
  }
  .rh-a {
    fill: var(--rh-a);
  }
</style>

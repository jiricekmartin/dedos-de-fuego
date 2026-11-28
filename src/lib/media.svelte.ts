/**
 * Reactive screen-size flags shared by the layout.
 *
 * - `singleColumn`: phone held upright — tab and fretboard stacked, fretboard pinned on top.
 * - `compact`: little room (narrow phone, or any phone turned sideways) — use the
 *   flatter fretboard and the small next-chord preview.
 *
 * Keep the queries in sync with the matching @media rules in SongView.svelte.
 */
export const SINGLE_COLUMN_QUERY = '(max-width: 699px) and (min-height: 501px)';
export const SHORT_QUERY = '(max-height: 500px)';

function watch(query: string, set: (v: boolean) => void): boolean {
  const mq = window.matchMedia(query);
  mq.addEventListener('change', (e) => set(e.matches));
  return mq.matches;
}

class Media {
  singleColumn = $state(false);
  short = $state(false);

  constructor() {
    this.singleColumn = watch(SINGLE_COLUMN_QUERY, (v) => (this.singleColumn = v));
    this.short = watch(SHORT_QUERY, (v) => (this.short = v));
  }

  get compact(): boolean {
    return this.singleColumn || this.short;
  }
}

export const media = new Media();

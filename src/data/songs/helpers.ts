import type { Duration, LeftFinger, Note, NoteEvent, RightFinger, StringNumber } from '../../types/song';

/**
 * Shorthands for writing songs compactly.
 *
 *   n(5, 3, 'p', 3)  → string 5, fret 3, plucked by the thumb, fretted with the ring finger
 *   q(n(...), n(...)) → a quarter-note event; several notes = plucked together
 */
export function n(string: StringNumber, fret: number, rh: RightFinger, lh: LeftFinger = 0): Note {
  return { string, fret, rh, lh };
}

const event =
  (duration: Duration) =>
  (...notes: Note[]): NoteEvent => ({ duration, notes });

export const w = event('w');
export const hd = event('h.');
export const h = event('h');
export const q = event('q');
export const e = event('e');

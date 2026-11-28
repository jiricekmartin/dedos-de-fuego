import type { Song } from '../../types/song';
import { measureBeats } from '../../lib/music';
import { chords } from '../chords';
import { morningArpeggio } from './morning-arpeggio';
import { warmups } from './warmups';

/**
 * All practice pieces. To add a new one, create a file next to this one
 * and append it to the list.
 */
export const songs: Song[] = [morningArpeggio];

export { warmups };

export function getSong(id: string): Song | undefined {
  return songs.find((s) => s.id === id) ?? warmups.find((s) => s.id === id);
}

/** Catches typos in song data while developing (never runs in production builds). */
function validate(song: Song): void {
  const [beats, unit] = song.timeSignature;
  const expected = beats * (4 / unit);
  song.measures.forEach((measure, i) => {
    const actual = measureBeats(measure);
    if (Math.abs(actual - expected) > 1e-6) {
      console.warn(`[${song.id}] measure ${i + 1} has ${actual} beats, expected ${expected}`);
    }
    if (measure.chord && !chords[measure.chord]) {
      console.warn(`[${song.id}] measure ${i + 1} uses unknown chord "${measure.chord}"`);
    }
    for (const ev of measure.events) {
      for (const note of ev.notes) {
        if (note.fret > 0 && !note.lh) {
          console.warn(`[${song.id}] measure ${i + 1}: fretted note without left-hand finger`);
        }
      }
    }
  });
}

if (import.meta.env.DEV) [...songs, ...warmups].forEach(validate);

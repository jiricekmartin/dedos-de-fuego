import type { Song } from '../../types/song';
import { measureBeats } from '../../lib/music';
import { chords } from '../chords';
import { morningArpeggio } from './morning-arpeggio';
import { warmups } from './warmups';
import { littleWaltz, twoFingerSong } from './level1';
import { quietRiver, shapeShifter } from './level2';
import { sundayWalk } from './level3';
import { eveningWaltz } from './level4';

/**
 * All practice pieces, easiest first. To add a new one, write it in the file for its
 * level (or a new file) and add it to this list.
 */
export const songs: Song[] = [
  twoFingerSong,
  littleWaltz,
  shapeShifter,
  quietRiver,
  morningArpeggio,
  sundayWalk,
  eveningWaltz,
];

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

/** Left-hand fingers must not cross: a higher-numbered finger never sits on a lower fret. */
function validateChordFingers(): void {
  for (const chord of Object.values(chords)) {
    const fretted = Object.values(chord.positions).filter((p) => p && p.fret > 0) as {
      fret: number;
      finger: number;
    }[];
    if (fretted.some((a) => fretted.some((b) => a.finger < b.finger && a.fret > b.fret))) {
      console.warn(`[chord ${chord.name}] left-hand fingers cross — check the fingering`);
    }
  }
}

if (import.meta.env.DEV) {
  [...songs, ...warmups].forEach(validate);
  validateChordFingers();
}

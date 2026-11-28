import type { Duration, LeftFinger, Measure, RightFinger, StringNumber } from '../types/song';

/** MIDI note numbers of the open strings in standard tuning (E A D G B E). */
export const OPEN_STRING_MIDI: Record<StringNumber, number> = {
  1: 64, // E4
  2: 59, // B3
  3: 55, // G3
  4: 50, // D3
  5: 45, // A2
  6: 40, // E2
};

/** Labels shown next to each string, top (string 1) to bottom (string 6). */
export const STRING_LABELS: Record<StringNumber, string> = {
  1: 'e',
  2: 'B',
  3: 'G',
  4: 'D',
  5: 'A',
  6: 'E',
};

export const STRINGS: StringNumber[] = [1, 2, 3, 4, 5, 6];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiOf(string: StringNumber, fret: number): number {
  return OPEN_STRING_MIDI[string] + fret;
}

export function noteName(midi: number): string {
  return NOTE_NAMES[midi % 12];
}

export function noteNameWithOctave(midi: number): string {
  return `${noteName(midi)}${Math.floor(midi / 12) - 1}`;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export const RIGHT_FINGER_NAMES: Record<RightFinger, string> = {
  p: 'thumb',
  i: 'index',
  m: 'middle',
  a: 'ring',
};

/** Spanish names the letters come from (pulgar, índice, medio, anular). */
export const RIGHT_FINGER_ORIGIN: Record<RightFinger, string> = {
  p: 'pulgar',
  i: 'índice',
  m: 'medio',
  a: 'anular',
};

export const LEFT_FINGER_NAMES: Record<LeftFinger, string> = {
  0: 'open string',
  1: 'index',
  2: 'middle',
  3: 'ring',
  4: 'little finger',
};

const BASE_BEATS: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };

/** Length of a note in quarter-note beats. */
export function durationBeats(duration: Duration): number {
  const base = BASE_BEATS[duration[0]];
  return duration.endsWith('.') ? base * 1.5 : base;
}

export function measureBeats(measure: Measure): number {
  return measure.events.reduce((sum, ev) => sum + durationBeats(ev.duration), 0);
}

/**
 * Counting syllable for a position inside a measure (in beats from its start):
 * whole beats are "1", "2", "3"; half-beats are "&"; quarter-beats "e" / "a".
 */
export function countLabel(beatOffset: number): string {
  const whole = Math.floor(beatOffset + 1e-6);
  const frac = beatOffset - whole;
  if (frac < 0.01) return String(whole + 1);
  if (Math.abs(frac - 0.5) < 0.01) return '&';
  if (Math.abs(frac - 0.25) < 0.01) return 'e';
  if (Math.abs(frac - 0.75) < 0.01) return 'a';
  return '';
}

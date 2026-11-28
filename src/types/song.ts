/**
 * Data model for practice pieces.
 *
 * A song is a list of measures; each measure is a list of events played one
 * after another; each event holds one or more notes that sound together
 * (several notes = they are plucked at the same time, like a block chord).
 */

/** Guitar string number. 1 = high E (thinnest), 6 = low E (thickest). */
export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6;

/** Right-hand plucking finger: p = thumb, i = index, m = middle, a = ring. */
export type RightFinger = 'p' | 'i' | 'm' | 'a';

/** Left-hand fretting finger: 1 = index … 4 = little finger, 0 = open string. */
export type LeftFinger = 0 | 1 | 2 | 3 | 4;

/**
 * Note length. w = whole, h = half, q = quarter, e = eighth, s = sixteenth.
 * A trailing dot makes it 1.5× longer (e.g. 'h.' = three quarter-note beats).
 */
export type Duration = 'w' | 'h' | 'q' | 'e' | 's' | 'w.' | 'h.' | 'q.' | 'e.';

export interface Note {
  string: StringNumber;
  /** 0 = open string. */
  fret: number;
  /** Right-hand finger that plucks the string. */
  rh: RightFinger;
  /** Left-hand finger that frets the note. Defaults to 0 for open strings. */
  lh?: LeftFinger;
}

export interface NoteEvent {
  duration: Duration;
  /** Notes that sound together. Empty array = rest. */
  notes: Note[];
}

export interface Measure {
  /** Chord id from src/data/chords.ts that the left hand holds in this measure. */
  chord?: string;
  events: NoteEvent[];
  /** Short teaching tip for this measure. Supports [[term]] glossary links. */
  lesson?: string;
}

export type Level = 1 | 2 | 3 | 4;

export interface Song {
  id: string;
  title: string;
  composer: string;
  /** Difficulty 1 (first steps) … 4 (advanced). See LEVELS in src/data/songs/levels.ts. */
  level: Level;
  /** 'piece' = a song to learn, 'warmup' = a short technical exercise. Defaults to 'piece'. */
  kind?: 'piece' | 'warmup';
  /** [beats per measure, beat unit], e.g. [3, 4] for 3/4. */
  timeSignature: [number, number];
  /** Suggested starting tempo in beats per minute. */
  tempo: number;
  /** Supports [[term]] glossary links. */
  description: string;
  measures: Measure[];
}

/** Index of one event inside a song: measure index + event index (both 0-based). */
export interface Position {
  m: number;
  e: number;
}

/** A chord shape the left hand holds. */
export interface ChordShape {
  /** Symbol shown above the tab, e.g. "Am". */
  name: string;
  /** Human-readable name, e.g. "A minor". */
  fullName: string;
  quality: 'major' | 'minor' | 'dominant 7th' | 'major 7th' | 'sus2';
  /** Note names in the chord; the first one is the root. */
  notes: string[];
  /** Fretted / open strings. Strings missing here are not played (muted). */
  positions: Partial<Record<StringNumber, { fret: number; finger: LeftFinger }>>;
  /** Short explanation. Supports [[term]] glossary links. */
  description: string;
}

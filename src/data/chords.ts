import type { ChordShape } from '../types/song';

/**
 * Open-position chord shapes used by the practice pieces.
 * Add new shapes here; songs refer to them by key (e.g. chord: 'Am').
 */
export const chords: Record<string, ChordShape> = {
  Em: {
    name: 'Em',
    fullName: 'E minor',
    quality: 'minor',
    notes: ['E', 'G', 'B'],
    positions: {
      6: { fret: 0, finger: 0 },
      5: { fret: 2, finger: 1 },
      4: { fret: 2, finger: 2 },
      3: { fret: 0, finger: 0 },
      2: { fret: 0, finger: 0 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'The easiest [[chord]]: two fingers side by side on fret 2 (strings A and D), everything ' +
      'else open. A [[minor-chord|minor chord]] built from E, G and B; the [[root]] E is the ' +
      'lowest open string.',
  },
  Asus2: {
    name: 'Asus2',
    fullName: 'A suspended 2nd',
    quality: 'sus2',
    notes: ['A', 'B', 'E'],
    positions: {
      5: { fret: 0, finger: 0 },
      4: { fret: 2, finger: 1 },
      3: { fret: 2, finger: 2 },
      2: { fret: 0, finger: 0 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'The Em shape moved one string towards the thin strings. A [[sus-chord|suspended chord]]: ' +
      'neither major nor minor, it sounds open and floating. The [[root]] A is the open 5th string.',
  },
  Cmaj7: {
    name: 'Cmaj7',
    fullName: 'C major seventh',
    quality: 'major 7th',
    notes: ['C', 'E', 'G', 'B'],
    positions: {
      5: { fret: 3, finger: 3 },
      4: { fret: 2, finger: 2 },
      3: { fret: 0, finger: 0 },
      2: { fret: 0, finger: 0 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'A soft, dreamy [[major-seventh-chord|major seventh chord]] (C, E, G, B). Only two fingers: ' +
      'middle on D2 and ring on A3, where the thumb finds the [[root]] C.',
  },
  G7: {
    name: 'G7',
    fullName: 'G dominant seventh',
    quality: 'dominant 7th',
    notes: ['G', 'B', 'D', 'F'],
    positions: {
      6: { fret: 3, finger: 3 },
      5: { fret: 2, finger: 2 },
      4: { fret: 0, finger: 0 },
      3: { fret: 0, finger: 0 },
      2: { fret: 0, finger: 0 },
      1: { fret: 1, finger: 1 },
    },
    description:
      'G with an added F — a [[seventh-chord|dominant seventh chord]] that pulls strongly back to ' +
      'C. Ring finger on the low string (fret 3), middle on A2, index reaching to the thinnest ' +
      'string at fret 1.',
  },
  Fmaj7: {
    name: 'Fmaj7',
    fullName: 'F major seventh',
    quality: 'major 7th',
    notes: ['F', 'A', 'C', 'E'],
    positions: {
      4: { fret: 3, finger: 3 },
      3: { fret: 2, finger: 2 },
      2: { fret: 1, finger: 1 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'An easy stand-in for the F chord, which needs a barre. A [[major-seventh-chord|major ' +
      'seventh chord]] (F, A, C, E) on the top four strings — fingers 1-2-3 on frets 1-2-3 in a ' +
      'diagonal line.',
  },
  Am: {
    name: 'Am',
    fullName: 'A minor',
    quality: 'minor',
    notes: ['A', 'C', 'E'],
    positions: {
      5: { fret: 0, finger: 0 },
      4: { fret: 2, finger: 2 },
      3: { fret: 2, finger: 3 },
      2: { fret: 1, finger: 1 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'A [[minor-chord|minor chord]] built from A, C and E. Minor chords sound darker or more ' +
      'melancholic. The [[root]] A is the open 5th string, so your thumb (p) starts there. ' +
      'String 6 is not part of the chord — do not play it.',
  },
  Dm: {
    name: 'Dm',
    fullName: 'D minor',
    quality: 'minor',
    notes: ['D', 'F', 'A'],
    positions: {
      4: { fret: 0, finger: 0 },
      3: { fret: 2, finger: 2 },
      2: { fret: 3, finger: 3 },
      1: { fret: 1, finger: 1 },
    },
    description:
      'A [[minor-chord|minor chord]] built from D, F and A. Only the top four strings are used; ' +
      'the [[root]] D is the open 4th string, played by the thumb. Fingers 1-2-3 sit on frets ' +
      '1-2-3 in a slanted line: index on the thinnest string, middle on G, ring on B.',
  },
  E: {
    name: 'E',
    fullName: 'E major',
    quality: 'major',
    notes: ['E', 'G#', 'B'],
    positions: {
      6: { fret: 0, finger: 0 },
      5: { fret: 2, finger: 2 },
      4: { fret: 2, finger: 3 },
      3: { fret: 1, finger: 1 },
      2: { fret: 0, finger: 0 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'A [[major-chord|major chord]] built from E, G# and B. Major chords sound bright and stable. ' +
      'All six strings ring; the [[root]] is the lowest open string.',
  },
  E7: {
    name: 'E7',
    fullName: 'E dominant seventh',
    quality: 'dominant 7th',
    notes: ['E', 'G#', 'B', 'D'],
    positions: {
      6: { fret: 0, finger: 0 },
      5: { fret: 2, finger: 2 },
      4: { fret: 0, finger: 0 },
      3: { fret: 1, finger: 1 },
      2: { fret: 0, finger: 0 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'An E major chord with an added D — the "seventh". This makes it a ' +
      '[[seventh-chord|dominant seventh chord]]: it sounds restless and wants to move on (resolve) ' +
      'to A minor. It is the E shape with the middle-finger lifted off string 4.',
  },
  C: {
    name: 'C',
    fullName: 'C major',
    quality: 'major',
    notes: ['C', 'E', 'G'],
    positions: {
      5: { fret: 3, finger: 3 },
      4: { fret: 2, finger: 2 },
      3: { fret: 0, finger: 0 },
      2: { fret: 1, finger: 1 },
      1: { fret: 0, finger: 0 },
    },
    description:
      'A [[major-chord|major chord]] built from C, E and G. The [[root]] C sits under your ring ' +
      'finger on string 5, fret 3 — that is where the thumb plays.',
  },
  G: {
    name: 'G',
    fullName: 'G major',
    quality: 'major',
    notes: ['G', 'B', 'D'],
    positions: {
      6: { fret: 3, finger: 2 },
      5: { fret: 2, finger: 1 },
      4: { fret: 0, finger: 0 },
      3: { fret: 0, finger: 0 },
      2: { fret: 0, finger: 0 },
      1: { fret: 3, finger: 3 },
    },
    description:
      'A [[major-chord|major chord]] built from G, B and D. The [[root]] G is on the lowest ' +
      'string at fret 3 (middle finger), and again on the top string at fret 3 (ring finger).',
  },
};

export function getChord(id: string | undefined): ChordShape | undefined {
  return id ? chords[id] : undefined;
}

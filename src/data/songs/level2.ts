import type { Note, NoteEvent, Song } from '../../types/song';
import { e, n, w } from './helpers';

/*
 * Level 2 — easy. Original pieces written for this app.
 * Two or three common chords and a steady eighth-note arpeggio.
 */

/** p – i – m – i twice in 4/4 eighth notes; the second bass note may differ. */
function pimi(bass1: Note, i: Note, m: Note, bass2: Note = bass1): NoteEvent[] {
  return [e(bass1), e(i), e(m), e(i), e(bass2), e(i), e(m), e(i)];
}

export const shapeShifter: Song = {
  id: 'shape-shifter',
  title: 'Shape Shifter',
  composer: 'Dedos de Fuego (original)',
  level: 2,
  timeSignature: [4, 4],
  tempo: 70,
  description:
    'Am and E look different, but they are the same three-finger shape on different strings. ' +
    'The right hand plays [[eighth-note|eighth notes]] p – i – m – i — count "1 & 2 & 3 & 4 &".',
  measures: [
    {
      chord: 'Am',
      lesson:
        'Am: index (1) on B1, middle (2) on D2, ring (3) on G2. The thumb alternates between the ' +
        'open A string and D2.',
      events: pimi(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(4, 2, 'p', 2)),
    },
    {
      chord: 'Am',
      events: pimi(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(4, 2, 'p', 2)),
    },
    {
      chord: 'E',
      lesson:
        'Move the whole shape one string towards the bass: index G1, middle A2, ring D2. That is ' +
        'E major — a brighter sound. The thumb now starts on the low E string.',
      events: pimi(n(6, 0, 'p'), n(3, 1, 'i', 1), n(2, 0, 'm'), n(5, 2, 'p', 2)),
    },
    {
      chord: 'E',
      events: pimi(n(6, 0, 'p'), n(3, 1, 'i', 1), n(2, 0, 'm'), n(5, 2, 'p', 2)),
    },
    {
      chord: 'Am',
      lesson: 'Shift the shape back as one piece. Keep the fingers curved, close to the strings.',
      events: pimi(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(4, 2, 'p', 2)),
    },
    {
      chord: 'E',
      events: pimi(n(6, 0, 'p'), n(3, 1, 'i', 1), n(2, 0, 'm'), n(5, 2, 'p', 2)),
    },
    {
      chord: 'Am',
      events: pimi(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(4, 2, 'p', 2)),
    },
    {
      chord: 'Am',
      lesson: 'Final [[chord]]: p, i, m and a together, ringing for four beats.',
      events: [w(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a'))],
    },
  ],
};

/** p – i – m – a – m – i – m – i in 4/4 eighth notes. */
function pimaPattern(bass: Note, i: Note, m: Note, a: Note): NoteEvent[] {
  return [e(bass), e(i), e(m), e(a), e(m), e(i), e(m), e(i)];
}

export const quietRiver: Song = {
  id: 'quiet-river',
  title: 'Quiet River',
  composer: 'Dedos de Fuego (original)',
  level: 2,
  timeSignature: [4, 4],
  tempo: 72,
  description:
    'A flowing [[arpeggio]] over three of the most common chords: Am, C and Em. Between Am and ' +
    'C two fingers stay down — only the ring finger moves.',
  measures: [
    {
      chord: 'Am',
      lesson: 'The fingers climb up p – i – m – a and then ripple back down. Keep it smooth ([[legato]]).',
      events: pimaPattern(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'Am',
      events: pimaPattern(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'C',
      lesson:
        'From Am to C: index (1) and middle (2) stay where they are ([[guide-finger|guide fingers]]). ' +
        'Only the ring finger jumps from G2 to A3 — the new bass note.',
      events: pimaPattern(n(5, 3, 'p', 3), n(3, 0, 'i'), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'C',
      events: pimaPattern(n(5, 3, 'p', 3), n(3, 0, 'i'), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'Em',
      lesson:
        'Em: index on A2, middle on D2. The thumb moves to the lowest string; i, m, a play open strings.',
      events: pimaPattern(n(6, 0, 'p'), n(3, 0, 'i'), n(2, 0, 'm'), n(1, 0, 'a')),
    },
    {
      chord: 'Em',
      events: pimaPattern(n(6, 0, 'p'), n(3, 0, 'i'), n(2, 0, 'm'), n(1, 0, 'a')),
    },
    {
      chord: 'Am',
      events: pimaPattern(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'Am',
      lesson: 'Let the last [[chord]] ring and fade out by itself.',
      events: [w(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a'))],
    },
  ],
};

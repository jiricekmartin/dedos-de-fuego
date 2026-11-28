import type { Note, NoteEvent, Song } from '../../types/song';
import { e, n, w } from './helpers';

/*
 * Level 3 — intermediate. Original piece written for this app.
 * The thumb keeps a steady beat on two bass strings while the fingers fill in between.
 */

/**
 * Alternating bass in 4/4 eighths: the thumb on every beat (root, other bass, root, other bass),
 * the fingers on the "&"s. The first note is a pinch — thumb and ring finger together.
 */
function walk(root: Note, other: Note, top: Note, i: Note, m: Note): NoteEvent[] {
  return [e(root, top), e(i), e(other), e(m), e(root), e(i), e(other), e(m)];
}

export const sundayWalk: Song = {
  id: 'sunday-walk',
  title: 'Sunday Walk',
  composer: 'Dedos de Fuego (original)',
  level: 3,
  timeSignature: [4, 4],
  tempo: 76,
  description:
    'An [[alternating-bass]] piece: the thumb walks steadily between two bass strings on every ' +
    '[[beat]], while index and middle play on the "&"s in between. Each measure starts with a ' +
    '[[pinch]] — thumb and ring finger together.',
  measures: [
    {
      chord: 'C',
      lesson:
        'Thumb: A3 – D2 – A3 – D2, one note per beat, like footsteps. Practise the thumb alone first, ' +
        'then add the fingers.',
      events: walk(n(5, 3, 'p', 3), n(4, 2, 'p', 2), n(1, 0, 'a'), n(3, 0, 'i'), n(2, 1, 'm', 1)),
    },
    {
      chord: 'Am',
      lesson: 'From C to Am only the ring finger moves (A3 → G2). The thumb walks A – D.',
      events: walk(n(5, 0, 'p'), n(4, 2, 'p', 2), n(1, 0, 'a'), n(3, 2, 'i', 3), n(2, 1, 'm', 1)),
    },
    {
      chord: 'Dm',
      lesson:
        'In Dm the bass stays on the open D string. The pinch now uses the index finger of the left ' +
        'hand on the thinnest string, fret 1.',
      events: walk(n(4, 0, 'p'), n(4, 0, 'p'), n(1, 1, 'a', 1), n(3, 2, 'i', 2), n(2, 3, 'm', 3)),
    },
    {
      chord: 'G7',
      lesson:
        'G7: the thumb walks between the low string (fret 3) and the open D string. The F on top ' +
        '(thinnest string, fret 1) wants to lead back to C.',
      events: walk(n(6, 3, 'p', 3), n(4, 0, 'p'), n(1, 1, 'a', 1), n(3, 0, 'i'), n(2, 0, 'm')),
    },
    {
      chord: 'C',
      events: walk(n(5, 3, 'p', 3), n(4, 2, 'p', 2), n(1, 0, 'a'), n(3, 0, 'i'), n(2, 1, 'm', 1)),
    },
    {
      chord: 'Am',
      events: walk(n(5, 0, 'p'), n(4, 2, 'p', 2), n(1, 0, 'a'), n(3, 2, 'i', 3), n(2, 1, 'm', 1)),
    },
    {
      chord: 'G7',
      lesson: 'Keep the thumb perfectly even, even while the left hand changes chords.',
      events: walk(n(6, 3, 'p', 3), n(4, 0, 'p'), n(1, 1, 'a', 1), n(3, 0, 'i'), n(2, 0, 'm')),
    },
    {
      chord: 'C',
      lesson: 'End on a full C [[chord]]: p, i, m, a together.',
      events: [w(n(5, 3, 'p', 3), n(3, 0, 'i'), n(2, 1, 'm', 1), n(1, 0, 'a'))],
    },
  ],
};

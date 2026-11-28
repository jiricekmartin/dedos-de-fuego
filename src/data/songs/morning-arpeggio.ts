import type { LeftFinger, Note, NoteEvent, RightFinger, Song, StringNumber } from '../../types/song';

/** Shorthand for one note: string, fret, right-hand finger, left-hand finger. */
function n(string: StringNumber, fret: number, rh: RightFinger, lh: LeftFinger = 0): Note {
  return { string, fret, rh, lh };
}

/** One eighth-note event with a single note. */
function e8(note: Note): NoteEvent {
  return { duration: 'e', notes: [note] };
}

/**
 * The pâ€“iâ€“mâ€“aâ€“mâ€“i pattern: six eighth notes = one 3/4 measure.
 * `last` replaces the final "i" note when a measure needs a variation.
 */
function pimami(p: Note, i: Note, m: Note, a: Note, last: Note = i): NoteEvent[] {
  return [e8(p), e8(i), e8(m), e8(a), e8(m), e8(last)];
}

/**
 * "Morning Arpeggio" â€” an original beginner study written for this app.
 * Free to use; not based on any existing piece.
 */
export const morningArpeggio: Song = {
  id: 'morning-arpeggio',
  title: 'Morning Arpeggio',
  composer: 'Dedos de Fuego (original study)',
  level: 3,
  timeSignature: [3, 4],
  tempo: 60,
  description:
    'A gentle [[arpeggio]] study in [[time-signature|3/4]] time. Every [[measure]] uses the ' +
    'right-hand pattern [[pima|p â€“ i â€“ m â€“ a â€“ m â€“ i]]: the thumb plays the [[bass]] note, then ' +
    'the index, middle and ring fingers climb up through the [[chord]] and come back down. ' +
    'Start at a slow [[tempo]] and make every note equally loud.',
  measures: [
    {
      chord: 'Am',
      lesson:
        'Place the whole Am [[chord]] shape before you pluck anything. The thumb plays the open ' +
        'A string â€” the [[root]] of the chord.',
      events: pimami(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'Dm',
      lesson:
        'The [[bass]] moves to the open D string (string 4). The fingers i, m, a stay on ' +
        'strings 3, 2 and 1 â€” only the left hand changes.',
      events: pimami(n(4, 0, 'p'), n(3, 2, 'i', 2), n(2, 3, 'm', 3), n(1, 1, 'a', 1)),
    },
    {
      chord: 'E',
      lesson:
        'The thumb jumps to the lowest string. E is a [[major-chord|major chord]] â€” listen how ' +
        'much brighter it sounds than Am.',
      events: pimami(n(6, 0, 'p'), n(3, 1, 'i', 1), n(2, 0, 'm'), n(1, 0, 'a')),
    },
    {
      chord: 'Am',
      lesson:
        'Back home to Am. Try to change chords quickly so there is no gap between the measures ' +
        '([[legato]]).',
      events: pimami(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'C',
      lesson:
        'The ring finger (3) now holds the [[bass]] note on string 5, fret 3. Keep your thumb ' +
        'there for the first note.',
      events: pimami(n(5, 3, 'p', 3), n(3, 0, 'i'), n(2, 1, 'm', 1), n(1, 0, 'a')),
    },
    {
      chord: 'G',
      lesson:
        'Thumb on string 6, fret 3. The ring finger reaches across to the high G on string 1, ' +
        'fret 3 â€” the same note name as the bass, two [[octave|octaves]] higher.',
      events: pimami(n(6, 3, 'p', 2), n(3, 0, 'i'), n(2, 0, 'm'), n(1, 3, 'a', 3)),
    },
    {
      chord: 'E7',
      lesson:
        'An [[seventh-chord|E7]] chord. The last note is a variation: the thumb plays the open ' +
        'D string. That D is the "seventh" that pulls the music back to Am.',
      events: pimami(n(6, 0, 'p'), n(3, 1, 'i', 1), n(2, 0, 'm'), n(1, 0, 'a'), n(4, 0, 'p')),
    },
    {
      chord: 'Am',
      lesson:
        'Pluck p, i, m and a at the same time â€” a block [[chord]] â€” and let it ring for the ' +
        'whole measure. You may slow down slightly into this last chord ([[rubato]]).',
      events: [
        {
          duration: 'h.',
          notes: [n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a')],
        },
      ],
    },
  ],
};

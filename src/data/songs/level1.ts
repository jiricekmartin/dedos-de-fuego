import type { NoteEvent, Song } from '../../types/song';
import { hd, n, q, w } from './helpers';

/*
 * Level 1 — first steps. Original pieces written for this app.
 * Two-finger chords, one note per beat, the right hand plays p-i-m(-a).
 */

/** One 4/4 measure: thumb on the bass, then i, m, a on the open G, B, e strings. */
const pima = (bass: NoteEvent): NoteEvent[] => [bass, q(n(3, 0, 'i')), q(n(2, 0, 'm')), q(n(1, 0, 'a'))];

export const twoFingerSong: Song = {
  id: 'two-finger-song',
  title: 'Two-Finger Song',
  composer: 'Dedos de Fuego (original)',
  level: 1,
  timeSignature: [4, 4],
  tempo: 70,
  description:
    'Your very first piece: only two chords, both made with the same two fingers. One note on ' +
    'every [[beat]] — count "1, 2, 3, 4". The thumb plays the [[bass]], then index, middle and ' +
    'ring fingers pluck the three thinnest strings ([[pima|p – i – m – a]]).',
  measures: [
    {
      chord: 'Em',
      lesson:
        'Place index (1) on the A string and middle (2) on the D string, both at fret 2. The ' +
        'right hand plays only open strings here — just let the chord ring.',
      events: pima(q(n(6, 0, 'p'))),
    },
    {
      chord: 'Em',
      lesson: 'Now the thumb plays string 5 — the note under your index finger.',
      events: pima(q(n(5, 2, 'p', 1))),
    },
    {
      chord: 'Asus2',
      lesson:
        'Move both fingers together one string towards the floor: the same shape, now on the D and ' +
        'G strings. That is Asus2, a [[sus-chord|suspended chord]].',
      events: [q(n(5, 0, 'p')), q(n(3, 2, 'i', 2)), q(n(2, 0, 'm')), q(n(1, 0, 'a'))],
    },
    {
      chord: 'Asus2',
      lesson: 'The thumb plays string 4 under your index finger.',
      events: [q(n(4, 2, 'p', 1)), q(n(3, 2, 'i', 2)), q(n(2, 0, 'm')), q(n(1, 0, 'a'))],
    },
    {
      chord: 'Em',
      lesson: 'Back up one string. Try to move both fingers at once, without looking.',
      events: pima(q(n(6, 0, 'p'))),
    },
    {
      chord: 'Asus2',
      events: [q(n(5, 0, 'p')), q(n(3, 2, 'i', 2)), q(n(2, 0, 'm')), q(n(1, 0, 'a'))],
    },
    {
      chord: 'Em',
      events: pima(q(n(5, 2, 'p', 1))),
    },
    {
      chord: 'Em',
      lesson:
        'The end: pluck p, i, m and a at the same time and let the [[chord]] ring for four beats ' +
        '(a [[whole-note|whole note]]).',
      events: [w(n(6, 0, 'p'), n(3, 0, 'i'), n(2, 0, 'm'), n(1, 0, 'a'))],
    },
  ],
};

/** One 3/4 measure: bass, then i and m on the open G and B strings. */
const waltz = (bass: NoteEvent): NoteEvent[] => [bass, q(n(3, 0, 'i')), q(n(2, 0, 'm'))];

export const littleWaltz: Song = {
  id: 'little-waltz',
  title: 'Little Waltz in E minor',
  composer: 'Dedos de Fuego (original)',
  level: 1,
  timeSignature: [3, 4],
  tempo: 80,
  description:
    'A gentle waltz in [[time-signature|3/4]]: "ONE – two – three". Thumb on beat one, then ' +
    'index and middle finger. Two chords, Em and Cmaj7, and the middle finger never has to lift ' +
    'between them — it is a [[guide-finger|guide finger]].',
  measures: [
    {
      chord: 'Em',
      lesson: 'Em with index (1) on A2 and middle (2) on D2. Make beat one a little stronger.',
      events: waltz(q(n(6, 0, 'p'))),
    },
    { chord: 'Em', events: waltz(q(n(5, 2, 'p', 1))) },
    {
      chord: 'Cmaj7',
      lesson:
        'To get Cmaj7, keep the middle finger on D2, lift the index and put the ring finger (3) on ' +
        'A3. The thumb plays that note.',
      events: waltz(q(n(5, 3, 'p', 3))),
    },
    {
      chord: 'Cmaj7',
      lesson: 'Thumb on string 4 — under the middle finger, which stays where it is.',
      events: waltz(q(n(4, 2, 'p', 2))),
    },
    { chord: 'Em', events: waltz(q(n(6, 0, 'p'))) },
    { chord: 'Cmaj7', events: waltz(q(n(5, 3, 'p', 3))) },
    { chord: 'Em', events: waltz(q(n(5, 2, 'p', 1))) },
    {
      chord: 'Em',
      lesson: 'Pluck all three together and let them ring for the whole measure.',
      events: [hd(n(6, 0, 'p'), n(3, 0, 'i'), n(2, 0, 'm'))],
    },
  ],
};

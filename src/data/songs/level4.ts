import type { Song } from '../../types/song';
import { e, hd, n, q } from './helpers';

/*
 * Level 4 — advanced. Original piece written for this app.
 * A singing melody on the top strings over a bass note on beat one. The left hand plays the
 * melody notes rather than holding full chord shapes, and the little finger joins in.
 *
 * Every measure: quarter (bass + melody together) – eighth – eighth – quarter = 3 beats.
 */
export const eveningWaltz: Song = {
  id: 'evening-waltz',
  title: 'Evening Waltz',
  composer: 'Dedos de Fuego (original)',
  level: 4,
  timeSignature: [3, 4],
  tempo: 66,
  description:
    'A [[melody]] over a bass line: the thumb plays one bass note at the start of each measure, ' +
    'the fingers sing the tune on the top strings. Bring the melody out with [[rest-stroke|rest ' +
    'strokes]] and keep the bass soft. The chord names show the harmony — here the left hand ' +
    'follows the melody instead of holding whole shapes.',
  measures: [
    {
      chord: 'Am',
      lesson:
        'Melody E – C – D – E. Alternate i and m on the B string; never pluck twice in a row with ' +
        'the same finger.',
      events: [
        q(n(5, 0, 'p'), n(1, 0, 'a')),
        e(n(2, 1, 'm', 1)),
        e(n(2, 3, 'i', 3)),
        q(n(1, 0, 'a')),
      ],
    },
    {
      chord: 'Dm',
      lesson: 'The melody steps down F – E – D – C. Let the open D bass ring underneath.',
      events: [
        q(n(4, 0, 'p'), n(1, 1, 'a', 1)),
        e(n(1, 0, 'm')),
        e(n(2, 3, 'i', 3)),
        q(n(2, 1, 'm', 1)),
      ],
    },
    {
      chord: 'E7',
      lesson: 'B – G# – B – D: the G# (G string, fret 1) is the note that leads home to A.',
      events: [
        q(n(6, 0, 'p'), n(2, 0, 'm')),
        e(n(3, 1, 'i', 1)),
        e(n(2, 0, 'm')),
        q(n(2, 3, 'i', 3)),
      ],
    },
    {
      chord: 'Am',
      lesson: 'Home again: C – A – C – E. The A is on the G string, fret 2 (ring finger, as in Am).',
      events: [
        q(n(5, 0, 'p'), n(2, 1, 'm', 1)),
        e(n(3, 2, 'i', 3)),
        e(n(2, 1, 'm', 1)),
        q(n(1, 0, 'a')),
      ],
    },
    {
      chord: 'Fmaj7',
      lesson:
        'The highest point: E – F – G – F. Ring finger holds the bass F (D string, fret 3); the ' +
        'little finger (4) reaches the G on the thinnest string, fret 3.',
      events: [
        q(n(4, 3, 'p', 3), n(1, 0, 'a')),
        e(n(1, 1, 'm', 1)),
        e(n(1, 3, 'a', 4)),
        q(n(1, 1, 'm', 1)),
      ],
    },
    {
      chord: 'Dm',
      lesson: 'D – F – E – D, gently falling. Take a little time here if you like ([[rubato]]).',
      events: [
        q(n(4, 0, 'p'), n(2, 3, 'm', 3)),
        e(n(1, 1, 'a', 1)),
        e(n(1, 0, 'm')),
        q(n(2, 3, 'i', 3)),
      ],
    },
    {
      chord: 'E',
      lesson: 'E – B – G# – B: the melody circles around the E chord, waiting to resolve.',
      events: [
        q(n(6, 0, 'p'), n(1, 0, 'a')),
        e(n(2, 0, 'm')),
        e(n(3, 1, 'i', 1)),
        q(n(2, 0, 'm')),
      ],
    },
    {
      chord: 'Am',
      lesson: 'The last chord: pluck p, i, m, a together and let the waltz fade away.',
      events: [hd(n(5, 0, 'p'), n(3, 2, 'i', 3), n(2, 1, 'm', 1), n(1, 0, 'a'))],
    },
  ],
};

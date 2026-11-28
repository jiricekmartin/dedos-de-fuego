import type { LeftFinger, Note, NoteEvent, RightFinger, Song, StringNumber } from '../../types/song';

/** Original warm-up exercises. The daily plan rotates through them. */

function n(string: StringNumber, fret: number, rh: RightFinger, lh: LeftFinger = 0): Note {
  return { string, fret, rh, lh };
}

const e8 = (note: Note): NoteEvent => ({ duration: 'e', notes: [note] });

/** p–i–m–a twice: thumb on the given bass string, fingers on open strings 3–2–1. */
const pimaTwice = (bass: StringNumber): NoteEvent[] =>
  [0, 1].flatMap(() => [e8(n(bass, 0, 'p')), e8(n(3, 0, 'i')), e8(n(2, 0, 'm')), e8(n(1, 0, 'a'))]);

export const openStringPima: Song = {
  id: 'warmup-open-pima',
  kind: 'warmup',
  title: 'Warm-up: Open-string p-i-m-a',
  composer: 'Dedos de Fuego (exercise)',
  level: 'beginner',
  timeSignature: [4, 4],
  tempo: 60,
  description:
    'Right hand only — the left hand rests. The thumb moves between the three [[bass]] strings while ' +
    'i, m, a stay on strings 3, 2, 1. Use [[free-stroke|free strokes]] and keep the volume even.',
  measures: [
    { events: pimaTwice(6), lesson: 'Thumb on the low E string. Let all strings ring.' },
    { events: pimaTwice(5), lesson: 'Thumb moves to the A string — the fingers do not move.' },
    { events: pimaTwice(4), lesson: 'Thumb on the D string.' },
    { events: pimaTwice(5), lesson: 'Back to A. Try it again with your eyes closed.' },
  ],
};

const imWalk = (s: StringNumber): NoteEvent[] =>
  ['i', 'm', 'i', 'm'].map((f) => e8(n(s, 0, f as RightFinger)));

export const restStrokeWalk: Song = {
  id: 'warmup-im-walk',
  kind: 'warmup',
  title: 'Warm-up: i-m walk',
  composer: 'Dedos de Fuego (exercise)',
  level: 'beginner',
  timeSignature: [4, 4],
  tempo: 70,
  description:
    'Alternate index and middle fingers (i, m) on single open strings, like walking. Try ' +
    '[[rest-stroke|rest strokes]]: after plucking, the finger lands on the next thicker string.',
  measures: [
    { events: [...imWalk(1), ...imWalk(2)], lesson: 'Never pluck twice with the same finger in a row.' },
    { events: [...imWalk(3), ...imWalk(2)], lesson: 'Keep the hand still — only the fingers move.' },
    { events: [...imWalk(1), ...imWalk(1)], lesson: 'Listen: are i and m equally loud?' },
  ],
};

const ascend = (s: StringNumber): NoteEvent[] =>
  ([1, 2, 3, 4] as const).map((f, k) => e8(n(s, f, k % 2 ? 'm' : 'i', f)));
const descend = (s: StringNumber): NoteEvent[] =>
  ([4, 3, 2, 1] as const).map((f, k) => e8(n(s, f, k % 2 ? 'm' : 'i', f)));

export const spider: Song = {
  id: 'warmup-spider',
  kind: 'warmup',
  title: 'Warm-up: Spider 1-2-3-4',
  composer: 'Dedos de Fuego (exercise)',
  level: 'beginner',
  timeSignature: [4, 4],
  tempo: 60,
  description:
    'Left-hand finger independence: one finger per [[fret]] — finger 1 on fret 1, finger 2 on ' +
    'fret 2 and so on ([[left-hand-fingers]]). The right hand alternates i and m.',
  measures: [
    { events: [...ascend(1), ...ascend(2)], lesson: 'Press just behind the fret wire, with the fingertip.' },
    { events: [...descend(2), ...descend(1)], lesson: 'Coming back down: keep the fingers close to the strings.' },
    { events: [...ascend(3), ...descend(3)], lesson: 'On string 3 the fingers have to arch a little more.' },
  ],
};

export const warmups: Song[] = [openStringPima, restStrokeWalk, spider];

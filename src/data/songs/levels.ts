import type { Level } from '../../types/song';

/** What each difficulty level means — shown on the song list. */
export const LEVELS: Record<Level, { name: string; description: string }> = {
  1: {
    name: 'First steps',
    description: 'One or two easy two-finger chords, one note per beat.',
  },
  2: {
    name: 'Easy',
    description: 'Two or three common chords and a steady eighth-note arpeggio.',
  },
  3: {
    name: 'Intermediate',
    description: 'More chord changes, the thumb moving between bass strings, notes plucked together.',
  },
  4: {
    name: 'Advanced',
    description: 'A melody over the bass, the little finger, and fingers that leave the chord shape.',
  },
};

export function levelLabel(level: Level): string {
  return `Level ${level} · ${LEVELS[level].name}`;
}

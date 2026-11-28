/**
 * Music terms explained in plain language.
 *
 * Teaching texts link to entries with [[key]] or [[key|visible label]].
 * Definitions may link to other entries the same way.
 */

export type GlossaryCategory = 'Reading tab' | 'Rhythm' | 'Harmony' | 'Technique' | 'Expression';

export interface GlossaryEntry {
  key: string;
  term: string;
  category: GlossaryCategory;
  /** One or two sentences shown in the popup. */
  short: string;
  /** Optional extra detail shown on the glossary page. */
  more?: string;
  /** Other spellings / translations, used by the glossary search. */
  aliases?: string[];
}

const entries: GlossaryEntry[] = [
  // ---------- Reading tab ----------
  {
    key: 'tablature',
    term: 'Tablature (tab)',
    category: 'Reading tab',
    short:
      'A way of writing guitar music with six lines — one per string. Numbers on the lines tell you which [[fret]] to press.',
    more: 'The top line is the thinnest string (high e), the bottom line the thickest (low E). A 0 means an [[open-string|open string]].',
    aliases: ['tab', 'tabulatura'],
  },
  {
    key: 'fret',
    term: 'Fret',
    category: 'Reading tab',
    short:
      'The metal strips across the neck. "Fret 2" means pressing the string just behind the second strip. Each fret raises the pitch by a semitone.',
    aliases: ['pražec'],
  },
  {
    key: 'open-string',
    term: 'Open string',
    category: 'Reading tab',
    short: 'A string played without pressing any fret — written as 0 in the tab.',
    aliases: ['prázdná struna'],
  },
  {
    key: 'pima',
    term: 'p – i – m – a',
    category: 'Reading tab',
    short:
      'Letters for the right-hand fingers, from Spanish: p = pulgar (thumb), i = índice (index), m = medio (middle), a = anular (ring).',
    more: 'In classical guitar the thumb usually plays the [[bass]] strings (4, 5, 6) and i, m, a play strings 3, 2, 1.',
    aliases: ['right hand fingers', 'pravá ruka', 'pima'],
  },
  {
    key: 'left-hand-fingers',
    term: 'Left-hand fingers 1–4',
    category: 'Reading tab',
    short: 'Numbers for the fretting hand: 1 = index, 2 = middle, 3 = ring, 4 = little finger. The thumb stays behind the neck.',
    aliases: ['levá ruka', 'fingering'],
  },
  {
    key: 'octave',
    term: 'Octave',
    category: 'Reading tab',
    short:
      'The distance between two notes with the same name, one twice as high as the other. Twelve [[fret|frets]] = one octave.',
    aliases: ['oktáva'],
  },

  // ---------- Rhythm ----------
  {
    key: 'beat',
    term: 'Beat',
    category: 'Rhythm',
    short: 'The steady pulse of the music — what you would tap your foot to. Counted 1, 2, 3…',
    aliases: ['doba', 'pulse'],
  },
  {
    key: 'measure',
    term: 'Measure (bar)',
    category: 'Rhythm',
    short:
      'A small group of [[beat|beats]] separated by vertical lines (barlines). The [[time-signature|time signature]] says how many beats are in each measure.',
    aliases: ['bar', 'takt'],
  },
  {
    key: 'time-signature',
    term: 'Time signature',
    category: 'Rhythm',
    short:
      'Two numbers like 3/4. The top number is how many beats are in one [[measure]]; the bottom number says which note gets one beat (4 = quarter note).',
    more: '3/4 feels like a waltz: ONE-two-three, ONE-two-three.',
    aliases: ['taktové označení', 'meter', '3/4'],
  },
  {
    key: 'tempo',
    term: 'Tempo',
    category: 'Rhythm',
    short: 'How fast the music goes, usually given in [[bpm|BPM]]. Practise slowly first, then raise the tempo step by step.',
    aliases: ['speed'],
  },
  {
    key: 'bpm',
    term: 'BPM',
    category: 'Rhythm',
    short: 'Beats per minute. 60 BPM = one [[beat]] every second; 120 BPM = two per second.',
    aliases: ['beats per minute'],
  },
  {
    key: 'metronome',
    term: 'Metronome',
    category: 'Rhythm',
    short:
      'A device (or app) that clicks on every [[beat]] to help you keep an even [[tempo]]. The first beat of each measure is usually accented.',
    aliases: ['metronom', 'click'],
  },
  {
    key: 'eighth-note',
    term: 'Eighth note',
    category: 'Rhythm',
    short:
      'Half a [[beat]] long — two eighth notes fit in one beat. Count them "1 & 2 & 3 &". In the tab they are joined by a beam under the notes.',
    aliases: ['osminová nota', 'quaver'],
  },

  // ---------- Harmony ----------
  {
    key: 'chord',
    term: 'Chord',
    category: 'Harmony',
    short:
      'Three or more different notes that sound good together. You can strike them all at once (block chord) or one after another ([[arpeggio]]).',
    aliases: ['akord'],
  },
  {
    key: 'root',
    term: 'Root',
    category: 'Harmony',
    short:
      'The note a [[chord]] is named after — A in A minor, C in C major. It is usually the lowest note and is played by the thumb.',
    aliases: ['základní tón'],
  },
  {
    key: 'major-chord',
    term: 'Major chord',
    category: 'Harmony',
    short: 'A chord that sounds bright, open or happy. Written with just the letter: C, G, E.',
    aliases: ['durový akord', 'dur'],
  },
  {
    key: 'minor-chord',
    term: 'Minor chord',
    category: 'Harmony',
    short: 'A chord that sounds darker, softer or sad. Written with a small "m": Am, Dm, Em.',
    aliases: ['mollový akord', 'moll'],
  },
  {
    key: 'seventh-chord',
    term: 'Seventh chord',
    category: 'Harmony',
    short:
      'A chord with one extra note added (the "seventh"), written e.g. E7. It sounds tense and wants to move on to another chord.',
    aliases: ['septakord', 'dominant seventh', '7'],
  },
  {
    key: 'bass',
    term: 'Bass',
    category: 'Harmony',
    short:
      'The lowest note(s) in the music. In fingerstyle the thumb (p) plays the bass on strings 4, 5 and 6 while the fingers play higher notes.',
    aliases: ['basový tón'],
  },

  // ---------- Technique ----------
  {
    key: 'fingerstyle',
    term: 'Fingerstyle',
    category: 'Technique',
    short:
      'Playing by plucking the strings with the fingertips and nails instead of a pick, so you can play [[bass]], [[chord|chords]] and melody at the same time.',
    aliases: ['prstová technika', 'fingerpicking'],
  },
  {
    key: 'arpeggio',
    term: 'Arpeggio',
    category: 'Technique',
    short:
      'Playing the notes of a [[chord]] one after another instead of all at once — like a harp. From Italian "arpa" = harp.',
    more: 'A typical pattern is [[pima|p – i – m – a]]: thumb on the bass, then index, middle and ring fingers on the higher strings.',
    aliases: ['arpeggio', 'rozložený akord'],
  },
  {
    key: 'free-stroke',
    term: 'Free stroke (tirando)',
    category: 'Technique',
    short:
      'The finger plucks the string and moves freely into the air without touching the next string. Used for arpeggios — it lets all strings ring.',
    aliases: ['tirando', 'volný úhoz'],
  },
  {
    key: 'rest-stroke',
    term: 'Rest stroke (apoyando)',
    category: 'Technique',
    short:
      'The finger plucks the string and comes to rest on the next string. Gives a stronger, fuller tone, often used for melodies.',
    aliases: ['apoyando', 'opřený úhoz'],
  },
  {
    key: 'legato',
    term: 'Legato',
    category: 'Expression',
    short: 'Smooth and connected, with no gaps between the notes. Italian for "tied together".',
    aliases: ['vázaně'],
  },

  // ---------- Expression ----------
  {
    key: 'rubato',
    term: 'Rubato',
    category: 'Expression',
    short:
      'Gently stretching or pushing the [[tempo]] for expression — slowing down a little here, moving on there. Italian for "stolen time".',
    aliases: ['volné tempo'],
  },
  {
    key: 'dynamics',
    term: 'Dynamics',
    category: 'Expression',
    short: 'How loud or soft the music is. p (piano) = soft, f (forte) = loud, mf = medium loud.',
    aliases: ['dynamika', 'piano', 'forte'],
  },
];

export const glossary: Record<string, GlossaryEntry> = Object.fromEntries(entries.map((e) => [e.key, e]));

export const glossaryList: GlossaryEntry[] = [...entries].sort((a, b) => a.term.localeCompare(b.term));

export const glossaryCategories: GlossaryCategory[] = ['Reading tab', 'Rhythm', 'Harmony', 'Technique', 'Expression'];

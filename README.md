# Dedos de Fuego

A web app for learning and practising **fingerstyle classical guitar** every day — built entirely
on **tablature**, no standard notation needed.

Live: https://jiricekmartin.github.io/dedos-de-fuego/

## Features

- **Tab + fretboard** — six-line tab with right-hand fingers (p, i, m, a) and left-hand fingers (1–4)
  on every note, a fretboard that shows the current note and chord shape, and chord cards that
  explain each chord (Am, C, E7…).
- **Playback** — Web Audio plucked-string synth, tempo slider, metronome with count-in, and looping
  of selected measures.
- **Glossary** — highlighted music terms anywhere in the lessons open a short explanation.
- **Daily practice** — warm-up, piece and review plan for today, with a streak counter.
  Progress is stored only in the browser (`localStorage`).
- Works on phones (responsive layout, fixed play/stop bar).

## Development

Requires [Node.js](https://nodejs.org) 20+.

```sh
npm install
npm run dev      # http://localhost:5173/dedos-de-fuego/
npm run check    # type check
npm run build    # production build into dist/
```

To open the dev server on a phone in the same network: `npm run dev -- --host`.

## Adding a song

Songs are plain TypeScript data in [`src/data/songs/`](src/data/songs/):

```ts
{
  chord: 'Am',                       // chord shape from src/data/chords.ts
  lesson: 'Tip with a [[glossary]] link',
  events: [
    { duration: 'e', notes: [{ string: 5, fret: 0, rh: 'p' }] },
    { duration: 'e', notes: [{ string: 3, fret: 2, rh: 'i', lh: 3 }] },
  ],
}
```

- `string`: 1 = high e … 6 = low E
- `rh`: `p` `i` `m` `a`; `lh`: 1–4 (0 / omitted = open string)
- `duration`: `w` `h` `q` `e` `s`, add `.` for dotted (`h.`)
- Several notes in one event are plucked together.

The shorthands in [`helpers.ts`](src/data/songs/helpers.ts) make this compact:
`q(n(5, 0, 'p'))` is a quarter note on the open A string played by the thumb, and
`w(n(5, 0, 'p'), n(1, 0, 'a'))` plucks two strings together for a whole measure.

Every song has a `level` from 1 to 4 (see [`levels.ts`](src/data/songs/levels.ts)):

| Level | Name | Typical content |
|---|---|---|
| 1 | First steps | one or two two-finger chords, one note per beat |
| 2 | Easy | two or three common chords, steady eighth-note arpeggio |
| 3 | Intermediate | more chord changes, alternating bass, pinches |
| 4 | Advanced | melody over bass, little finger, notes outside chord shapes |

Write the song in the file for its level (`level1.ts` … `level4.ts`) and add it to the `songs`
list in `src/data/songs/index.ts`. In dev mode the console warns about measures with the wrong
number of beats, unknown chords, missing left-hand fingers or crossing fingers in a chord shape.

Glossary terms live in [`src/data/glossary.ts`](src/data/glossary.ts); link to them from any
teaching text with `[[key]]` or `[[key|label]]`.

## Versioning

The app uses [Semantic Versioning](https://semver.org/) — `MAJOR.MINOR.PATCH`. The version lives in
`package.json` and is shown in the page footer together with the build commit and date.

While the app is still taking shape it stays at `0.x`:

| Change | Bump | Example |
|---|---|---|
| New feature, new song set, visible behaviour change | MINOR | 0.3.0 → 0.4.0 |
| Bug fix, content fix, tooling / CI only | PATCH | 0.3.0 → 0.3.1 |
| Considered feature-complete and stable | → 1.0.0 | |

After 1.0.0, MAJOR is reserved for changes that break saved progress (e.g. a new storage format).

For each pull request: bump the version and add an entry to [CHANGELOG.md](CHANGELOG.md).

```sh
npm version minor --no-git-tag-version   # or: patch
```

## Deployment

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which type-checks,
builds and publishes to GitHub Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**.

All music in this repository is original and written for this app.

# Changelog

All notable changes to Dedos de Fuego. Versions follow [Semantic Versioning](https://semver.org/)
— see "Versioning" in [README.md](README.md).

## [0.4.1] — 2026-11-28
### Fixed
- Garbled dashes (three odd characters shown instead of "–") in the Morning Arpeggio and warm-up texts.
### Changed
- Glossary is English-only: Czech alternative names removed from "Also:" and the search;
  only English synonyms (e.g. quaver, bar, fingerpicking) remain.
### Added
- `npm run check` (and so every deploy) now fails on broken text encoding or a UTF-8 BOM.

## [0.4.0] — 2026-11-28
### Added
- Six new original pieces in four difficulty levels:
  - Level 1 · First steps: *Two-Finger Song* (Em, Asus2), *Little Waltz in E minor* (Em, Cmaj7)
  - Level 2 · Easy: *Shape Shifter* (Am, E), *Quiet River* (Am, C, Em)
  - Level 3 · Intermediate: *Sunday Walk* (alternating bass: C, Am, Dm, G7)
  - Level 4 · Advanced: *Evening Waltz* (melody over bass, little finger)
- New chords: Em, Asus2, Cmaj7, G7, Fmaj7.
- New glossary terms: quarter note, whole note, major seventh chord, suspended chord, melody,
  pinch, alternating bass, guide finger.
- Daily plan: choose your level; the daily piece rotates through pieces at that level.
### Changed
- Song list grouped by level, with the chords of each piece.
- *Morning Arpeggio* is now Level 3 (it uses six chords).

## [0.3.0] — 2026-11-28
### Added
- Version, build commit and build date shown in the page footer.
- This changelog.

## [0.2.1] — 2026-11-28
### Changed
- Deploy workflow uses GitHub Actions versions that run on Node 24
  (checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5).

## [0.2.0] — 2026-11-28
### Added
- Next-chord preview under the fretboard (optional) with tips on which fingers can stay down.
- Sound modes: full sound, metronome only, or silent.
- Phone layout: compact fretboard panel that can be folded away.
- Tablet and phone-sideways layout: tab on the left, fretboard column on the right.
### Changed
- All chord pictures use the same horizontal fretboard as the main view.
- Display toggles are remembered between visits.
### Fixed
- Dm fingering: standard 1-2-3 shape (index e1, middle G2, ring B3).
- Auto-scroll keeps the playing row below the pinned fretboard panel.
- Right column no longer cut off on iPhones turned sideways (notch, narrow column).

## [0.1.0] — 2026-11-28
### Added
- First version: tablature with right- and left-hand fingering, fretboard view, chord cards,
  Web Audio playback with tempo, metronome and measure loop, glossary with clickable terms,
  daily practice plan with streak counter, original study "Morning Arpeggio" and three warm-ups.
- Deployment to GitHub Pages.

[0.4.1]: https://github.com/jiricekmartin/dedos-de-fuego/compare/a3d7448...main
[0.4.0]: https://github.com/jiricekmartin/dedos-de-fuego/pull/5
[0.3.0]: https://github.com/jiricekmartin/dedos-de-fuego/pull/4
[0.2.1]: https://github.com/jiricekmartin/dedos-de-fuego/pull/3
[0.2.0]: https://github.com/jiricekmartin/dedos-de-fuego/pull/2
[0.1.0]: https://github.com/jiricekmartin/dedos-de-fuego/pull/1

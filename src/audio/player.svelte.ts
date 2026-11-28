import type { Position, Song } from '../types/song';
import { durationBeats, midiOf } from '../lib/music';
import { GuitarSynth } from './synth';

const LOOKAHEAD_MS = 25; // how often the scheduler wakes up
const SCHEDULE_AHEAD = 0.12; // seconds of audio scheduled in advance

export type SoundMode = 'all' | 'metronome' | 'off';

type Cue ={ time: number; pos: Position | null; countIn: number | null };

/**
 * Plays a song through the Web Audio API.
 *
 * Uses the standard "look-ahead scheduler" pattern: a timer runs every 25 ms
 * and schedules the notes that start within the next ~120 ms on the audio
 * clock. Tempo changes therefore take effect on the very next note.
 * A requestAnimationFrame loop moves the visual cursor in sync with the sound.
 */
export class Player {
  playing = $state(false);
  tempo = $state(60);
  loopEnabled = $state(false);
  loopFrom = $state(0);
  loopTo = $state(0);
  metronome = $state(false);
  /**
   * What the app plays. In every mode the cursor and count-in numbers keep running,
   * so you can play along on your own guitar.
   * - 'all': guitar (+ metronome clicks when the metronome is switched on)
   * - 'metronome': only the metronome clicks — no guitar, no tapped notes
   * - 'off': silence
   */
  private _soundMode = $state<SoundMode>('all');
  /** Event that is sounding now (null before the first note / during count-in). */
  position = $state<Position | null>(null);
  /** Count-in beat being shown (1, 2, 3…), or null. */
  countIn = $state<number | null>(null);

  private ctx: AudioContext | null = null;
  private synth: GuitarSynth | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private raf = 0;
  private cues: Cue[] = [];
  private cursor: Position = { m: 0, e: 0 };
  private beatInMeasure = 0;
  private nextTime = 0;
  private endTime: number | null = null;

  constructor(private readonly song: Song) {
    this.tempo = song.tempo;
    this.loopTo = Math.min(1, song.measures.length - 1);
  }

  get soundMode(): SoundMode {
    return this._soundMode;
  }

  set soundMode(value: SoundMode) {
    this._soundMode = value;
    // Silence guitar notes that are already ringing; new sounds are skipped where they are made.
    if (value !== 'all') this.synth?.stopAll();
  }

  /** Guitar notes are audible. */
  private get guitarOn(): boolean {
    return this._soundMode === 'all';
  }

  /** Metronome clicks are audible: switched on, or forced by the "metronome only" mode. */
  get clicksOn(): boolean {
    return this._soundMode === 'metronome' || (this._soundMode === 'all' && this.metronome);
  }

  /** Quarter-note beats in one measure (3/4 → 3, 6/8 → 3). */
  private get measureLength(): number {
    const [beats, unit] = this.song.timeSignature;
    return beats * (4 / unit);
  }

  async start(fromMeasure = 0): Promise<void> {
    if (this.playing) return;
    this.ctx ??= new AudioContext({ latencyHint: 'interactive' });
    await this.ctx.resume();
    if (!this.synth) {
      this.synth = new GuitarSynth(this.ctx);
      this.synth.prepare(
        this.song.measures.flatMap((m) =>
          m.events.flatMap((e) => e.notes.map((n) => midiOf(n.string, n.fret))),
        ),
      );
    }

    const first = this.loopEnabled ? this.loopFrom : fromMeasure;
    this.cursor = { m: first, e: 0 };
    this.beatInMeasure = 0;
    this.endTime = null;
    this.cues = [];
    this.nextTime = this.ctx.currentTime + 0.08;

    // One measure of count-in before the music starts (shown even when silent).
    if (this.metronome || this._soundMode === 'metronome') {
      const spb = 60 / this.tempo;
      for (let b = 0; b < this.measureLength; b++) {
        if (this.clicksOn) this.synth.click(this.nextTime, b === 0);
        this.cues.push({ time: this.nextTime, pos: null, countIn: b + 1 });
        this.nextTime += spb;
      }
    }

    this.playing = true;
    this.tick();
    this.timer = setInterval(this.tick, LOOKAHEAD_MS);
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    cancelAnimationFrame(this.raf);
    this.synth?.stopAll();
    this.cues = [];
    this.countIn = null;
    this.playing = false;
  }

  toggle(fromMeasure = 0): void {
    if (this.playing) this.stop();
    else void this.start(fromMeasure);
  }

  /** Play a single event right now (used when tapping a note in the tab). */
  async preview(pos: Position): Promise<void> {
    if (this.playing || !this.guitarOn) return;
    this.ctx ??= new AudioContext({ latencyHint: 'interactive' });
    await this.ctx.resume();
    this.synth ??= new GuitarSynth(this.ctx);
    const ev = this.song.measures[pos.m]?.events[pos.e];
    if (!ev) return;
    const t = this.ctx.currentTime + 0.01;
    for (const n of ev.notes) this.synth.pluck(midiOf(n.string, n.fret), n.string, t, 0.7);
  }

  dispose(): void {
    this.stop();
    void this.ctx?.close();
    this.ctx = null;
    this.synth = null;
  }

  private tick = (): void => {
    const ctx = this.ctx;
    if (!ctx || !this.synth) return;
    while (this.endTime === null && this.nextTime < ctx.currentTime + SCHEDULE_AHEAD) {
      this.scheduleNext(this.synth);
    }
  };

  private scheduleNext(synth: GuitarSynth): void {
    const measure = this.song.measures[this.cursor.m];
    const ev = measure.events[this.cursor.e];
    const spb = 60 / this.tempo;
    const beats = durationBeats(ev.duration);
    const t = this.nextTime;

    if (this.clicksOn) {
      for (let b = Math.ceil(this.beatInMeasure - 1e-6); b < this.beatInMeasure + beats - 1e-6; b++) {
        synth.click(t + (b - this.beatInMeasure) * spb, b === 0);
      }
    }

    // The thumb (bass) is played a little stronger, like a real guitarist would.
    const chordFactor = ev.notes.length > 1 ? 0.75 : 1;
    if (this.guitarOn) {
      for (const n of ev.notes) {
        const velocity = (n.rh === 'p' ? 0.85 : 0.65) * chordFactor;
        synth.pluck(midiOf(n.string, n.fret), n.string, t, velocity);
      }
    }
    this.cues.push({ time: t, pos: { ...this.cursor }, countIn: null });

    this.nextTime += beats * spb;
    this.beatInMeasure += beats;
    this.advance();
  }

  private advance(): void {
    const c = this.cursor;
    c.e++;
    if (c.e < this.song.measures[c.m].events.length) return;

    c.e = 0;
    c.m++;
    this.beatInMeasure = 0;
    const loopEnd = Math.max(this.loopFrom, this.loopTo);
    if (this.loopEnabled && c.m > loopEnd) {
      c.m = Math.min(this.loopFrom, this.loopTo);
    } else if (c.m >= this.song.measures.length) {
      // Let the final note ring for its full length, then stop.
      this.endTime = this.nextTime;
    }
  }

  private frame = (): void => {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    const now = ctx.currentTime;
    while (this.cues.length && this.cues[0].time <= now) {
      const cue = this.cues.shift()!;
      this.countIn = cue.countIn;
      if (cue.pos) this.position = cue.pos;
    }
    if (this.endTime !== null && now >= this.endTime) {
      this.playing = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  };
}

import { midiToFrequency } from '../lib/music';

/**
 * Plucked-string synthesiser based on the Karplus–Strong algorithm:
 * a short burst of noise is fed through a delay line whose length matches
 * the pitch; averaging neighbouring samples makes it decay like a real string.
 * Buffers are rendered once per pitch and cached, so playback is cheap.
 */
export class GuitarSynth {
  private readonly cache = new Map<number, AudioBuffer>();
  private readonly master: GainNode;
  /** Last voice on each string — re-plucking a string stops its previous note. */
  private readonly voices = new Map<number, { src: AudioBufferSourceNode; gain: GainNode }>();

  constructor(private readonly ctx: AudioContext) {
    // Gentle low-pass for a warmer, nylon-string tone.
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 3200;
    tone.Q.value = 0.4;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;

    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(tone).connect(comp).connect(ctx.destination);
  }

  /** Pre-render buffers so the first notes do not stutter. */
  prepare(midis: Iterable<number>): void {
    for (const m of midis) this.buffer(m);
  }

  pluck(midi: number, string: number, when: number, velocity = 0.75): void {
    const prev = this.voices.get(string);
    if (prev) {
      // Damp the previous note on this string just before the new one starts.
      prev.gain.gain.setTargetAtTime(0, when - 0.005, 0.012);
      prev.src.stop(when + 0.15);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer(midi);
    const gain = this.ctx.createGain();
    gain.gain.value = velocity;
    src.connect(gain).connect(this.master);
    src.start(when);
    src.onended = () => {
      if (this.voices.get(string)?.src === src) this.voices.delete(string);
      gain.disconnect();
    };
    this.voices.set(string, { src, gain });
  }

  /** Metronome tick. The first beat of a measure is higher and louder. */
  click(when: number, accent: boolean): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = accent ? 1760 : 1180;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, when + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(when);
    osc.stop(when + 0.08);
  }

  /** Quickly fade out everything that is still ringing. */
  stopAll(): void {
    const now = this.ctx.currentTime;
    for (const { src, gain } of this.voices.values()) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, 0.02);
      try {
        src.stop(now + 0.2);
      } catch {
        /* already stopped */
      }
    }
    this.voices.clear();
  }

  private buffer(midi: number): AudioBuffer {
    const cached = this.cache.get(midi);
    if (cached) return cached;

    const sr = this.ctx.sampleRate;
    const freq = midiToFrequency(midi);
    const seconds = 4;
    const length = Math.floor(sr * seconds);
    const buffer = this.ctx.createBuffer(1, length, sr);
    const out = buffer.getChannelData(0);

    // The averaging filter adds half a sample of delay, so subtract it.
    const period = Math.max(2, Math.round(sr / freq - 0.5));
    const ring = new Float32Array(period);

    // Softened noise burst = fingertip pluck rather than a pick.
    let prev = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      prev = prev * 0.5 + white * 0.5;
      ring[i] = prev;
    }

    // Per-period loss tuned so notes fade over roughly 3–4 seconds.
    const t60 = 3.5;
    const decay = Math.pow(0.001, 1 / (t60 * freq));

    let idx = 0;
    for (let i = 0; i < length; i++) {
      const next = (idx + 1) % period;
      const sample = ring[idx];
      out[i] = sample;
      ring[idx] = decay * 0.5 * (sample + ring[next]);
      idx = next;
    }

    // Short fade-in to avoid a click, normalise loudness.
    let peak = 0;
    for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(out[i]));
    const norm = peak > 0 ? 0.6 / peak : 1;
    const fadeIn = Math.floor(sr * 0.002);
    for (let i = 0; i < length; i++) {
      out[i] *= norm * (i < fadeIn ? i / fadeIn : 1);
    }

    this.cache.set(midi, buffer);
    return buffer;
  }
}

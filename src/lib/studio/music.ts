import type { MusicId } from './types';

/**
 * Soundtracks are composed in code with Web Audio, so there are no samples,
 * no downloads and no licences to clear.
 */

export const TRACKS: { id: MusicId; label: string; hint: string }[] = [
  { id: 'upbeat', label: 'Upbeat', hint: '118 BPM, bright' },
  { id: 'chill', label: 'Chill', hint: '84 BPM, soft' },
  { id: 'luxe', label: 'Luxe', hint: 'Slow, airy pads' },
  { id: 'energy', label: 'Energy', hint: '128 BPM, driving' },
  { id: 'none', label: 'No music', hint: 'Silent' },
];

const RATE = 48000;

interface Recipe {
  bpm: number;
  /** MIDI notes per bar. */
  chords: number[][];
  kick: number[];
  clap: number[];
  hat: number[];
  bass: number[];
  arp: boolean;
  pad: number;
  cutoff: number;
}

// Step numbers are sixteenths within a bar.
const RECIPES: Record<Exclude<MusicId, 'none' | 'custom'>, Recipe> = {
  upbeat: {
    bpm: 118,
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [67, 71, 74, 76]],
    kick: [0, 4, 8, 12],
    clap: [4, 12],
    hat: [2, 6, 10, 14],
    bass: [0, 3, 6, 10],
    arp: true,
    pad: 0.05,
    cutoff: 2600,
  },
  chill: {
    bpm: 84,
    chords: [[62, 65, 69, 72], [67, 71, 74, 77], [60, 64, 67, 71], [57, 60, 64, 67]],
    kick: [0, 7, 10],
    clap: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    bass: [0, 7, 10],
    arp: false,
    pad: 0.09,
    cutoff: 1500,
  },
  luxe: {
    bpm: 72,
    chords: [[57, 64, 67, 71], [53, 60, 64, 69], [60, 64, 67, 74], [55, 62, 67, 71]],
    kick: [],
    clap: [],
    hat: [],
    bass: [0],
    arp: true,
    pad: 0.12,
    cutoff: 1300,
  },
  energy: {
    bpm: 128,
    chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]],
    kick: [0, 4, 8, 12],
    clap: [4, 12],
    hat: [2, 3, 6, 10, 11, 14],
    bass: [2, 3, 6, 7, 10, 11, 14, 15],
    arp: true,
    pad: 0.05,
    cutoff: 3400,
  },
};

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = b.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < d.length; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = (seed / 2147483647) * 2 - 1;
  }
  return b;
}

function scheduleTrack(ctx: OfflineAudioContext, out: AudioNode, r: Recipe, duration: number) {
  const step = 60 / r.bpm / 4;
  const bar = step * 16;
  const noise = noiseBuffer(ctx);

  const tone = (
    type: OscillatorType,
    freq: number,
    t: number,
    len: number,
    gain: number,
    cutoff: number,
    attack = 0.005,
    pan = 0
  ) => {
    if (t >= duration) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    osc.connect(f).connect(g).connect(p).connect(out);
    osc.start(t);
    osc.stop(t + len + 0.02);
  };

  const hit = (t: number, len: number, gain: number, type: BiquadFilterType, freq: number) => {
    if (t >= duration) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(out);
    src.start(t, 0, len + 0.02);
  };

  for (let b = 0; b * bar < duration; b++) {
    const t0 = b * bar;
    const chord = r.chords[b % r.chords.length];
    chord.forEach((n, i) => {
      const pan = (i / Math.max(1, chord.length - 1)) * 1.2 - 0.6;
      tone('sawtooth', hz(n) * 1.002, t0, bar * 1.05, r.pad, r.cutoff * 0.6, bar * 0.15, pan);
      tone('triangle', hz(n) * 0.998, t0, bar * 1.05, r.pad * 1.3, r.cutoff, bar * 0.1, -pan);
    });
    if (r.arp) {
      for (let s = 0; s < 16; s += 2) {
        const n = chord[(s / 2) % chord.length] + 12;
        tone('triangle', hz(n), t0 + s * step, step * 3, 0.09, r.cutoff * 1.6, 0.004, s % 4 ? 0.35 : -0.35);
      }
    }
    for (const s of r.bass) tone('triangle', hz(chord[0] - 24), t0 + s * step, step * 2.2, 0.32, 700);
    for (const s of r.hat) hit(t0 + s * step, 0.05, 0.09, 'highpass', 8000);
    for (const s of r.clap) hit(t0 + s * step, 0.16, 0.22, 'bandpass', 1700);
    for (const s of r.kick) {
      const t = t0 + s * step;
      if (t >= duration) continue;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(0.6, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }
}

export interface SoundtrackOptions {
  music: MusicId;
  /** 0..1 */
  volume: number;
  custom?: AudioBuffer | null;
  voice?: AudioBuffer | null;
}

/** Mixes music and voiceover to exactly `duration` seconds. Returns null when there is nothing to hear. */
export async function buildSoundtrack(o: SoundtrackOptions, duration: number): Promise<AudioBuffer | null> {
  const hasMusic = o.volume > 0 && (o.music === 'custom' ? Boolean(o.custom) : o.music !== 'none');
  if (!hasMusic && !o.voice) return null;
  const ctx = new OfflineAudioContext(2, Math.ceil(duration * RATE), RATE);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.ratio.value = 12;
  limiter.connect(ctx.destination);

  if (hasMusic) {
    const bus = ctx.createGain();
    // Music dips under the voice so speech stays clear.
    const level = o.volume * (o.voice ? 0.32 : 0.9);
    const fade = Math.min(1.2, duration / 4);
    bus.gain.setValueAtTime(level, 0);
    bus.gain.setValueAtTime(level, duration - fade);
    bus.gain.linearRampToValueAtTime(0.0001, duration);
    bus.connect(limiter);
    if (o.music === 'custom' && o.custom) {
      const src = ctx.createBufferSource();
      src.buffer = o.custom;
      src.loop = o.custom.duration < duration;
      src.connect(bus);
      src.start(0);
    } else if (o.music !== 'none' && o.music !== 'custom') {
      scheduleTrack(ctx, bus, RECIPES[o.music], duration);
    }
  }
  if (o.voice) {
    const src = ctx.createBufferSource();
    src.buffer = o.voice;
    const g = ctx.createGain();
    g.gain.value = 1.15;
    src.connect(g).connect(limiter);
    src.start(0.15);
  }
  return ctx.startRendering();
}

export async function decodeAudio(file: Blob): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, RATE, RATE);
  try {
    return await ctx.decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error('This audio file could not be opened. Try an MP3, M4A or WAV file.');
  }
}

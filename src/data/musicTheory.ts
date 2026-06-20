// Lightweight music theory helpers used to procedurally compose original,
// royalty-free stem patterns. Everything here is generated math, not sampled
// or transcribed from any existing recording.

export function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = () => number;

export function pick<T>(rng: Rng, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function chance(rng: Rng, p: number) {
  return rng() < p;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToNote(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  return `${name}${octave}`;
}

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

export type ScaleName = keyof typeof SCALES;

const ROOT_MIDI: Record<string, number> = {
  C: 48, D: 50, E: 52, F: 53, G: 55, A: 57, Bb: 58, Eb: 51,
};

export interface ScaleContext {
  rootMidi: number;
  scale: number[];
}

// degree can be any integer (negative or >scale length) and wraps across octaves
export function noteForDegree(ctx: ScaleContext, degree: number, octaveShift = 0): number {
  const len = ctx.scale.length;
  const octave = Math.floor(degree / len);
  const idx = ((degree % len) + len) % len;
  return ctx.rootMidi + ctx.scale[idx] + 12 * octave + 12 * octaveShift;
}

// builds a diatonic triad starting at the given scale degree
export function triadForDegree(ctx: ScaleContext, degree: number, octaveShift = 0): string[] {
  return [
    midiToNote(noteForDegree(ctx, degree, octaveShift)),
    midiToNote(noteForDegree(ctx, degree + 2, octaveShift)),
    midiToNote(noteForDegree(ctx, degree + 4, octaveShift)),
  ];
}

export function rootNoteName(name: string): number {
  return ROOT_MIDI[name] ?? ROOT_MIDI.C;
}

export const ROOT_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'Bb', 'Eb'];

// A handful of pleasant 4-chord scale-degree progressions (0-indexed scale degrees)
export const PROGRESSIONS: number[][] = [
  [0, 3, 4, 0],
  [0, 4, 5, 3],
  [5, 3, 0, 4],
  [0, 5, 3, 4],
  [0, 3, 0, 4],
  [5, 4, 0, 3],
];

// Drum step patterns (16 steps, true = hit). A few presets per feel.
export const DRUM_PATTERNS: boolean[][] = [
  [true, false, false, false, true, false, false, false, true, false, false, false, true, false, true, false],
  [true, false, true, false, false, false, true, false, true, false, false, true, false, false, true, false],
  [true, false, false, false, true, false, false, true, false, false, true, false, true, false, false, false],
  [true, false, false, true, false, false, true, false, false, true, false, false, true, false, false, true],
];

// Bass rhythm presets: which of the 16 steps get a bass hit
export const BASS_PATTERNS: boolean[][] = [
  [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false],
  [true, false, true, false, false, false, false, true, false, false, true, false, false, false, false, false],
  [true, false, false, true, false, false, false, false, true, false, false, true, false, false, false, false],
];

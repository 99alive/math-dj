import type { GradeBand, StemId } from '../types';
import {
  mulberry32,
  pick,
  chance,
  SCALES,
  PROGRESSIONS,
  DRUM_PATTERNS,
  BASS_PATTERNS,
  ROOT_NAMES,
  rootNoteName,
  triadForDegree,
  midiToNote,
  noteForDegree,
  type ScaleName,
  type ScaleContext,
} from './musicTheory';

export type StepNote = string | string[] | null;

export interface StemPattern {
  id: StemId;
  notes: StepNote[];
  subdivision: '8n' | '16n';
}

export interface Song {
  id: string;
  title: string;
  bpm: number;
  vibe: string;
  genre: string;
  band: GradeBand;
  stems: StemPattern[];
}

export interface Album {
  id: string;
  title: string;
  band: GradeBand;
  description: string;
  songs: Song[];
}

interface Genre {
  name: string;
  bpmRange: [number, number];
  scale: ScaleName;
  feel: 'straight' | 'syncopated';
}

const GENRES: Genre[] = [
  { name: 'Pop', bpmRange: [98, 116], scale: 'major', feel: 'straight' },
  { name: 'Hip-Hop', bpmRange: [82, 96], scale: 'minor', feel: 'syncopated' },
  { name: 'EDM', bpmRange: [124, 132], scale: 'minor', feel: 'straight' },
  { name: 'Lo-fi', bpmRange: [72, 86], scale: 'dorian', feel: 'syncopated' },
  { name: 'Latin Pop', bpmRange: [100, 112], scale: 'major', feel: 'syncopated' },
  { name: 'Synthwave', bpmRange: [104, 118], scale: 'minor', feel: 'straight' },
  { name: 'Funk', bpmRange: [100, 110], scale: 'mixolydian', feel: 'syncopated' },
  { name: 'Trap', bpmRange: [70, 78], scale: 'minor', feel: 'syncopated' },
  { name: 'Cinematic', bpmRange: [88, 100], scale: 'dorian', feel: 'straight' },
  { name: 'Disco', bpmRange: [112, 122], scale: 'major', feel: 'straight' },
];

const TITLE_ADJ = [
  'Sunny', 'Neon', 'Midnight', 'Electric', 'Golden', 'Cosmic', 'Velvet', 'Turbo', 'Glitter', 'Wild',
  'Rooftop', 'Lucky', 'Solar', 'Crystal', 'Rebel', 'Sky', 'Retro', 'Lava', 'Mellow', 'Bright',
  'Hyper', 'Disco', 'Quantum', 'Ocean', 'Funky',
];
const TITLE_NOUN = [
  'Groove', 'Beat', 'Pulse', 'Vibes', 'Drop', 'Rhythm', 'Wave', 'Bounce', 'Spark', 'Anthem',
  'Flow', 'Hustle', 'Echo', 'Glow', 'Mix', 'Riff', 'Charge', 'Motion', 'Signal', 'Storm',
  'Cruise', 'Static', 'Horizon', 'Frequency', 'Loop',
];

const BANDS: GradeBand[] = ['g1_2', 'g3', 'g4_5', 'g6_7', 'g8'];
const SONGS_PER_BAND = 24;

function titleFor(rng: () => number): string {
  return `${pick(rng, TITLE_ADJ)} ${pick(rng, TITLE_NOUN)}`;
}

function buildSong(seed: number, band: GradeBand): Song {
  const rng = mulberry32(seed);
  const genre = GENRES[seed % GENRES.length];
  const bpm = genre.bpmRange[0] + Math.floor(rng() * (genre.bpmRange[1] - genre.bpmRange[0]));
  const rootName = pick(rng, ROOT_NAMES);
  const ctx: ScaleContext = { rootMidi: rootNoteName(rootName), scale: SCALES[genre.scale] };
  const progression = pick(rng, PROGRESSIONS);

  const drumBase = pick(rng, DRUM_PATTERNS);
  const bassBase = pick(rng, BASS_PATTERNS);

  const drumNotes: StepNote[] = drumBase.map((hit) => (hit ? 'C2' : null));

  const bassNotes: StepNote[] = bassBase.map((hit, i) => {
    if (!hit) return null;
    const chordIdx = Math.floor(i / 4) % progression.length;
    const degree = progression[chordIdx];
    return midiToNote(noteForDegree(ctx, degree, -1));
  });

  const chordNotes: StepNote[] = Array.from({ length: 16 }, (_, i) => {
    if (i % 4 !== 0) return null;
    const chordIdx = Math.floor(i / 4) % progression.length;
    const degree = progression[chordIdx];
    return triadForDegree(ctx, degree, 0);
  });

  const leadNotes: StepNote[] = Array.from({ length: 16 }, (_, i) => {
    const density = genre.feel === 'syncopated' ? 0.55 : 0.65;
    if (!chance(rng, density)) return null;
    const chordIdx = Math.floor(i / 4) % progression.length;
    const degree = progression[chordIdx] + pick(rng, [0, 2, 4, 5]);
    return midiToNote(noteForDegree(ctx, degree, 1));
  });

  const vocalNotes: StepNote[] = Array.from({ length: 16 }, (_, i) => {
    if (i % 2 !== 0) return null;
    if (!chance(rng, 0.5)) return null;
    const chordIdx = Math.floor(i / 4) % progression.length;
    const degree = progression[chordIdx] + pick(rng, [0, 4]);
    return midiToNote(noteForDegree(ctx, degree, 1));
  });

  const subdivision = '16n' as const;

  return {
    id: `song-${seed}`,
    title: titleFor(rng),
    bpm,
    vibe: genre.name,
    genre: genre.name,
    band,
    stems: [
      { id: 'drums', subdivision, notes: drumNotes },
      { id: 'bass', subdivision, notes: bassNotes },
      { id: 'chords', subdivision, notes: chordNotes },
      { id: 'lead', subdivision, notes: leadNotes },
      { id: 'vocal', subdivision, notes: vocalNotes },
    ],
  };
}

function buildCatalog(): Song[] {
  const all: Song[] = [];
  let seed = 1;
  for (const band of BANDS) {
    for (let i = 0; i < SONGS_PER_BAND; i++) {
      all.push(buildSong(seed, band));
      seed++;
    }
  }
  return all;
}

export const CATALOG: Song[] = buildCatalog();

const BAND_ALBUM_META: Record<GradeBand, { title: string; description: string }> = {
  g1_2: { title: 'Addition Avenue', description: 'Sunny block-party tracks for early addition & subtraction.' },
  g3: { title: 'Times Table Town', description: 'Groovy beats built for multiplication & division.' },
  g4_5: { title: 'Fraction Funk', description: 'Funk-pop and disco for decimals, fractions, and big numbers.' },
  g6_7: { title: 'Percent Park', description: 'High-energy synth and trap for percentages and integers.' },
  g8: { title: 'Algebra Arena', description: 'Big-room anthems for algebra, exponents, and equations.' },
};

export const ALBUMS: Album[] = BANDS.map((band) => ({
  id: `album-${band}`,
  title: BAND_ALBUM_META[band].title,
  band,
  description: BAND_ALBUM_META[band].description,
  songs: CATALOG.filter((s) => s.band === band),
}));

export function findSong(songId: string): { song: Song; album: Album } | null {
  for (const album of ALBUMS) {
    const song = album.songs.find((s) => s.id === songId);
    if (song) return { song, album };
  }
  return null;
}

export function albumForBand(band: GradeBand): Album {
  return ALBUMS.find((a) => a.band === band) ?? ALBUMS[0];
}

export const TOTAL_SONG_COUNT = CATALOG.length;

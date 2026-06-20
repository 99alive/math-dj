export type StemId = 'drums' | 'bass' | 'chords' | 'lead' | 'vocal';

export const STEM_ORDER: StemId[] = ['drums', 'bass', 'chords', 'lead', 'vocal'];

export const STEM_META: Record<StemId, { label: string; emoji: string; color: string }> = {
  drums: { label: 'Drums', emoji: '🥁', color: '#FF3D8A' },
  bass: { label: 'Bass', emoji: '🎛️', color: '#FFB23D' },
  chords: { label: 'Chords', emoji: '🎹', color: '#3DEFFF' },
  lead: { label: 'Lead', emoji: '🎚️', color: '#4ADE80' },
  vocal: { label: 'Vocal Hook', emoji: '🎤', color: '#A78BFA' },
};

export type GradeBand = 'g1_2' | 'g3' | 'g4_5' | 'g6_7' | 'g8';

export const GRADE_BAND_META: Record<GradeBand, { title: string; blurb: string }> = {
  g1_2: { title: 'Grades 1\u20132', blurb: 'Addition & subtraction to 20' },
  g3: { title: 'Grade 3', blurb: 'Multiplication & division' },
  g4_5: { title: 'Grades 4\u20135', blurb: 'Multi-digit ops & decimals' },
  g6_7: { title: 'Grades 6\u20137', blurb: 'Percentages & negative numbers' },
  g8: { title: 'Grade 8', blurb: 'Basic algebra' },
};

export function bandForGrade(grade: number): GradeBand {
  if (grade <= 2) return 'g1_2';
  if (grade === 3) return 'g3';
  if (grade <= 5) return 'g4_5';
  if (grade <= 7) return 'g6_7';
  return 'g8';
}

export interface PlayerProfile {
  name: string;
  photoUrl?: string;
  loggedIn: boolean;
}

export interface SongProgress {
  unlockedStems: StemId[];
  completed: boolean;
}

export interface ConceptStat {
  correct: number;
  incorrect: number;
}

export interface ProgressState {
  grade: number | null;
  band: GradeBand | null;
  songs: Record<string, SongProgress>;
  bestScore: number;
  levelsCompleted: number;
  totalCorrect: number;
  totalAnswered: number;
  conceptStats: Record<string, ConceptStat>;
}

export function emptySongProgress(): SongProgress {
  return { unlockedStems: [], completed: false };
}

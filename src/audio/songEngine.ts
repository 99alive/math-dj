import * as Tone from 'tone';
import type { StemId } from '../types';
import type { Song } from '../data/songs';

let started = false;
let analyser: Tone.Analyser | null = null;
let masterGain: Tone.Gain | null = null;

const stemGains: Partial<Record<StemId, Tone.Gain>> = {};
const stemInstruments: Partial<Record<StemId, any>> = {};
const stemSequences: Partial<Record<StemId, Tone.Sequence>> = {};

let currentSongId: string | null = null;
let fxSynth: Tone.MembraneSynth | null = null;
let airhornSynth: Tone.PolySynth | null = null;
let correctSynth: Tone.PolySynth | null = null;
let wrongSynth: Tone.MembraneSynth | null = null;

export async function ensureAudioStarted() {
  if (started) return;
  await Tone.start();
  started = true;
  analyser = new Tone.Analyser('waveform', 256);
  masterGain = new Tone.Gain(0.95).connect(analyser).toDestination();
  fxSynth = new Tone.MembraneSynth({ octaves: 6, pitchDecay: 0.3 }).connect(masterGain);
  airhornSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.4 },
  }).connect(masterGain);
  correctSynth = new Tone.PolySynth(Tone.Synth).connect(masterGain);
  wrongSynth = new Tone.MembraneSynth({ octaves: 2, pitchDecay: 0.02 }).connect(masterGain);
}

export function getAnalyser() {
  return analyser;
}

function buildInstrument(stem: StemId, out: Tone.Gain) {
  switch (stem) {
    case 'drums':
      return new Tone.MembraneSynth({ octaves: 5, pitchDecay: 0.04 }).connect(out);
    case 'bass':
      return new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.3 },
        filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.3, baseFrequency: 150, octaves: 3 },
      }).connect(out);
    case 'chords':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.05, decay: 0.3, sustain: 0.4, release: 0.8 },
      }).connect(out);
    case 'lead':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 18 },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.2, release: 0.4 },
      }).connect(out);
    case 'vocal':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2,
        modulationIndex: 6,
        envelope: { attack: 0.05, decay: 0.4, sustain: 0.2, release: 0.5 },
      }).connect(out);
  }
}

function disposeCurrent() {
  Object.values(stemSequences).forEach((seq) => seq?.dispose());
  Object.values(stemInstruments).forEach((inst) => inst?.dispose());
  Object.values(stemGains).forEach((g) => g?.dispose());
  (Object.keys(stemSequences) as StemId[]).forEach((k) => delete stemSequences[k]);
  (Object.keys(stemInstruments) as StemId[]).forEach((k) => delete stemInstruments[k]);
  (Object.keys(stemGains) as StemId[]).forEach((k) => delete stemGains[k]);
}

export async function loadSong(song: Song, unlockedStems: StemId[]) {
  await ensureAudioStarted();
  disposeCurrent();
  currentSongId = song.id;

  Tone.Transport.bpm.value = song.bpm;

  for (const stemPattern of song.stems) {
    const gain = new Tone.Gain(unlockedStems.includes(stemPattern.id) ? 0.85 : 0).connect(masterGain!);
    stemGains[stemPattern.id] = gain;
    const instrument = buildInstrument(stemPattern.id, gain);
    stemInstruments[stemPattern.id] = instrument;

    const seq = new Tone.Sequence(
      (time, note) => {
        if (note === null) return;
        const dur = stemPattern.subdivision;
        if (stemPattern.id === 'drums') {
          instrument.triggerAttackRelease(note, dur, time);
        } else if (Array.isArray(note)) {
          instrument.triggerAttackRelease(note, dur, time);
        } else {
          instrument.triggerAttackRelease(note, dur, time);
        }
      },
      stemPattern.notes,
      stemPattern.subdivision
    );
    seq.start(0);
    stemSequences[stemPattern.id] = seq;
  }

  if (Tone.Transport.state !== 'started') {
    Tone.Transport.start();
  }
}

export function unlockStemLive(stem: StemId) {
  const gain = stemGains[stem];
  if (gain) gain.gain.rampTo(0.85, 1.2);
}

export function setStemVolume(stem: StemId, volume01: number) {
  const gain = stemGains[stem];
  if (gain) gain.gain.rampTo(volume01, 0.15);
}

export function getStemVolume(stem: StemId): number {
  return stemGains[stem]?.gain.value ?? 0;
}

export function stopSong() {
  Tone.Transport.stop();
  disposeCurrent();
  currentSongId = null;
}

export function getCurrentSongId() {
  return currentSongId;
}

export async function playScratch() {
  await ensureAudioStarted();
  const now = Tone.now();
  fxSynth?.triggerAttackRelease('C4', '8n', now);
  fxSynth?.triggerAttackRelease('A3', '16n', now + 0.08);
  fxSynth?.triggerAttackRelease('C4', '16n', now + 0.16);
}

export async function playAirhorn() {
  await ensureAudioStarted();
  const now = Tone.now();
  airhornSynth?.triggerAttackRelease(['C5', 'C5'], '8n', now);
  airhornSynth?.triggerAttackRelease(['C5', 'C5'], '8n', now + 0.18);
  airhornSynth?.triggerAttackRelease(['C5', 'C5'], '4n', now + 0.36);
}

export async function playUnlockFanfare() {
  await ensureAudioStarted();
  const now = Tone.now();
  airhornSynth?.triggerAttackRelease('C5', '16n', now);
  airhornSynth?.triggerAttackRelease('E5', '16n', now + 0.1);
  airhornSynth?.triggerAttackRelease('G5', '16n', now + 0.2);
  airhornSynth?.triggerAttackRelease('C6', '8n', now + 0.3);
}

export function setMasterVolume(volume01: number) {
  masterGain?.gain.rampTo(volume01, 0.2);
}

export async function playCorrect() {
  await ensureAudioStarted();
  correctSynth?.triggerAttackRelease(['C5', 'E5', 'G5'], '8n');
}

export async function playWrong() {
  await ensureAudioStarted();
  wrongSynth?.triggerAttackRelease('A1', '8n');
}

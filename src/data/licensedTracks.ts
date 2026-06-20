// ---------------------------------------------------------------------------
// Optional: licensed audio tracks (e.g. from Pixabay)
// ---------------------------------------------------------------------------
// Math DJ's main soundtrack is 120 procedurally-composed tracks (src/data/songs.ts
// + src/audio/songEngine.ts) generated live with Tone.js -- no audio files, no
// licensing step, no copyright risk. That's the recommended default.
//
// If you'd still like to use real licensed tracks (e.g. from
// https://pixabay.com/music/search/kid%20game/), this file is where they plug in.
// Nothing here fetches or scrapes audio automatically -- Pixabay's license requires
// a human to review and download each track, so this is intentionally a manual,
// opt-in slot:
//
//   1. Go to https://pixabay.com/music/search/kid%20game/ in your browser.
//   2. Download the tracks you want (Pixabay's free license covers this -- no
//      attribution legally required, but crediting the artist is appreciated).
//   3. Drop the files in /public/audio/licensed/.
//   4. Add an entry below for each one, matching it to a song id from
//      src/data/songs.ts (see CATALOG in that file for valid ids), or leave
//      songId unset to add it as a bonus "Licensed Tracks" bin in the Library.
//
// When a LICENSED_TRACKS entry exists for a song, the player can use it as a
// drop-in stand-in for that song's audio in supported components -- but doing
// the actual swap is left to you / a follow-up task, since it depends on which
// piece (full mix vs. stems) you've downloaded.

export interface LicensedTrack {
  /** Matches a Song.id from src/data/songs.ts, if replacing/augmenting a specific track. */
  songId?: string;
  title: string;
  artist: string;
  /** Path under /public, e.g. '/audio/licensed/sunny-arcade-loop.mp3'. */
  src: string;
  sourceUrl: string;
  license: 'Pixabay Content License';
}

// Empty by default -- add your own downloaded tracks here.
export const LICENSED_TRACKS: LicensedTrack[] = [
  // {
  //   songId: 'song-1',
  //   title: 'Example Kid Game Loop',
  //   artist: 'Some Pixabay Artist',
  //   src: '/audio/licensed/example-kid-game-loop.mp3',
  //   sourceUrl: 'https://pixabay.com/music/...',
  //   license: 'Pixabay Content License',
  // },
];

# Harmony Music Player

A single-page music player built with React and TypeScript. It wraps the HTML5 Audio API in a responsive interface with playlist, shuffle and repeat controls.

![Screenshot](docs/screenshot.png)

## Features

- Play, pause, previous, next and seek
- Shuffle that never repeats the current song
- Repeat off, one or all, plus an autoplay toggle
- Volume control and elapsed/total time display
- Playlist with a now-playing indicator, selectable by mouse or the Enter key
- Responsive layout

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide icons, Vitest and Testing Library.

## Getting started

Requires Node.js 18 or later.

```bash
git clone https://github.com/Shaariff53/React-Music-Player.git
cd React-Music-Player
npm ci
npm run dev
```

Open <http://localhost:8080>.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build in `dist/` |
| `npm test` | Unit and component tests |
| `npm run lint` | ESLint |

## Adding songs

The playlist lives in `src/data/songs.ts`:

```ts
{
  id: 11,
  title: "Song title",
  artist: "Artist",
  duration: 180, // seconds, shown in the playlist
  cover: "https://example.com/cover.jpg",
  audioSrc: "https://example.com/track.mp3"
}
```

The bundled entries are sample data. Their audio is [SoundHelix](https://www.soundhelix.com/audio-examples) demo music, not the songs named in the titles.

## Architecture

```text
src/
├── components/music/
│   ├── MusicPlayer.tsx    # Owns playback state and the audio element
│   ├── PlayerControls.tsx, ProgressBar.tsx, VolumeControl.tsx
│   └── Playlist.tsx, AlbumArt.tsx, NowPlayingIndicator.tsx
├── lib/playback.ts        # Pure logic for choosing the next song
├── data/songs.ts          # Playlist
├── components/ui/         # shadcn/ui primitives
└── test/                  # Vitest tests
```

`MusicPlayer` holds all state and passes values and callbacks to presentational components. Next-song selection is a pure function shared by the Next button and the end-of-track handler, so both follow the same rules.

## Limitations

- Audio and cover images load from external URLs, so an internet connection is required
- Volume, queue and playback position are not saved between visits

## License

[MIT](LICENSE)

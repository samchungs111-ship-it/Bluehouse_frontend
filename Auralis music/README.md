# Auralis

A modern music streaming app — built with React, Vite, HTML, CSS and vanilla JavaScript.

**Theme:** five semantic brand colors — purple (primary), blue (streaming), green (offline-ready), red (live/alerts), grey (chrome) — plus a full dark/light mode toggle.

## Features

- **Streaming playback** with real transport controls (play/pause/seek/next/prev/volume)
- **Live equalizer visualizer** — a canvas driven by the real Web Audio API `AnalyserNode`, reacting to whatever is actually playing
- **Synced lyrics panel** — auto-scrolling, line-by-line, click any line to jump to that timestamp
- **Offline downloads** — tap the download icon on any track to cache it in IndexedDB; it'll keep playing with no internet connection, and the app shows a live "Streaming / Offline" status
- **Dark & light mode**, saved across sessions
- **Search, playlists, library, liked songs**

## Getting started in VS Code

1. Unzip this folder and open it in VS Code (`File → Open Folder`)
2. Open a terminal in VS Code (`` Ctrl+` `` / `` Cmd+` ``)
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the dev server:
   ```bash
   npm run dev
   ```
5. Open the printed local URL (usually `http://localhost:5173`)

## Live music search

The Search page now calls **Apple's iTunes Search API** (`src/services/musicApi.js`) for real artist/song results — millions of real tracks, real artwork, no API key or sign-up required, and it can be called straight from the browser (CORS-enabled).

**The trade-off:** iTunes only returns a **30-second preview clip** per track, not the full song — that's the only way to get a real, working catalog without a backend server. Preview-only results are marked with a "Preview" badge in the track list.

### Why not Spotify directly?

Spotify's Web API needs a client ID + secret exchanged for an access token, and that exchange has to happen on a server — a secret shipped in frontend JavaScript is visible to anyone who opens devtools. This project is 100% client-side (no backend), so Spotify can't be wired in safely here as-is. Two ways to add it later:

1. **Add a small backend** (even a single serverless function) that holds your Spotify client secret, requests an access token via the Client Credentials flow, and proxies search requests to your frontend.
2. **Use Spotify's iframe Embed Player** for individual tracks/playlists instead of the custom `<audio>` player — no secret needed, but you lose the custom equalizer/lyrics sync since Spotify's embed controls its own playback.

Once you have a token-issuing backend, swap the body of `searchOnline()` in `src/services/musicApi.js` to call Spotify's `/v1/search` endpoint and map its response into the same track shape (`id`, `title`, `artist`, `album`, `duration`, `src`, `artwork`).

## Notes

- The local demo catalog (`src/data/tracks.js`) uses freely-reusable placeholder audio files and original placeholder lyrics — this still powers Home, Playlists, and Library.
- Live search results from the API don't have synced lyrics (iTunes doesn't provide them) — the lyrics panel will say so for those tracks.
- Downloaded tracks are cached with IndexedDB, entirely client-side — no backend required for the offline demo to work. Note that downloading a *live search* result depends on the preview URL allowing cross-origin fetch; if a download fails, the track will still stream fine, it just can't be cached for offline use.
- To simulate going offline, open DevTools → Network tab → set to "Offline", or toggle Wi-Fi off.

## Project structure

```
src/
├── components/     UI building blocks (Sidebar, TopBar, TrackRow, TrackList,
│                   NowPlayingBar, Equalizer, LyricsPanel, PlaylistGrid, StatusBanner)
├── context/        React context providers (Theme, Library/offline, Player)
├── hooks/          IndexedDB offline-storage wrapper
├── data/           Track & playlist catalog
├── pages/          Home, Search, Library views
├── styles/         Design tokens (colors, type, spacing)
├── App.jsx         Layout shell
└── main.jsx        Entry point
```

# Spectra — Audio Visualizer & Playlist Studio

An interactive, in-browser audio dashboard built with React and the Web Audio API.
Upload tracks, organize them into playlists, watch a real-time 5-band spectrum
waveform as they play, and drag to select regions you can loop, extract, or
annotate with timestamped notes — all stored locally in your browser
(IndexedDB + localStorage), no server required.

## Features

- **Waveform + live spectrum view** — toggle between a static color-graded
  waveform (red → purple → blue → green, mapped across the frequency range)
  and a real-time frequency-bar visualizer driven by an `AnalyserNode`.
- **Click-to-seek & drag-to-select** — click the waveform to jump to a
  timestamp, or drag to select a region.
- **Slice & extract** — loop a selected region, or extract it as a brand new
  track (encoded to WAV) that gets added straight to your library.
- **Timestamped annotations** — drop a note at any point in the track; notes
  appear as flags on the waveform and can be edited or removed later.
- **Playlists** — organize tracks into as many playlists as you like.
- **Light & dark mode** — toggle from the sidebar; your choice is remembered.
- **Fully local** — audio files never leave your browser. Metadata lives in
  `localStorage`; the audio binary data lives in `IndexedDB`.

## Getting started

Requires [Node.js](https://nodejs.org) 18+ installed.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`) in your
browser.

### Building for production

```bash
npm run build
npm run preview   # preview the production build locally
```

## Project structure

```
spectra-studio/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                     # React entry point, imports all styles
    ├── App.jsx                      # Top-level layout & data wiring
    ├── styles/                      # CSS design tokens + per-area stylesheets
    │   ├── variables.css            #   colors, type scale, spacing, dark/light theme
    │   ├── global.css
    │   ├── layout.css
    │   ├── buttons.css
    │   ├── sidebar.css
    │   ├── library.css
    │   ├── waveform.css
    │   └── overlays.css
    ├── context/
    │   ├── ThemeContext.jsx         # dark/light mode
    │   ├── LibraryContext.jsx       # tracks, playlists, annotations + persistence
    │   └── ToastContext.jsx         # lightweight notifications
    ├── hooks/
    │   ├── useAudioPlayer.js        # Web Audio API transport engine
    │   └── useAnimationFrame.js     # rAF loop helper for high-frequency updates
    ├── utils/
    │   ├── db.js                    # IndexedDB wrapper for audio blobs
    │   ├── waveform.js              # peak downsampling + canvas drawing
    │   ├── wavEncoder.js            # AudioBuffer -> WAV, and buffer slicing
    │   └── format.js                # time/byte formatting, id generation
    └── components/
        ├── Layout/                 # Sidebar, TopBar
        ├── Library/                # UploadDropzone, TrackList, AddToPlaylistDialog
        ├── Waveform/                # WaveformStage (the hero canvas + transport)
        ├── Annotations/             # AddAnnotationDialog, AnnotationPopover
        └── UI/                      # Dialog, ThemeToggle, Icons
```

## Design notes

The five accent colors (red, purple, blue, green, grey) are modeled directly
on an audio frequency spectrum rather than used as arbitrary decoration: the
waveform's played portion is colored as a gradient across all four hues
(red = low end → green = high end), so the visualizer itself embodies the
palette. Grey carries all neutral UI chrome in both themes.

Typography pairs **Space Grotesk** (display/headings) with **Inter** (UI text)
and **JetBrains Mono** (timestamps, durations, storage figures) for a
technical-but-warm feel appropriate to an audio tool.

## Browser support

Requires a modern browser with support for the Web Audio API, Canvas, and
IndexedDB (all current versions of Chrome, Firefox, Safari, and Edge work
fine). Web Audio API playback of very large files (very long albums/mixes)
will use more memory since the whole file is decoded into a PCM buffer up
front — this is what enables instant waveform rendering and sample-accurate
slicing.

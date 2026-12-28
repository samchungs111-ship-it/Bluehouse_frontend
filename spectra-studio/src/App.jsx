import { useEffect, useMemo, useRef, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LibraryProvider, useLibrary } from './context/LibraryContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { useAudioPlayer } from './hooks/useAudioPlayer.js';
import Sidebar from './components/Layout/Sidebar.jsx';
import TopBar from './components/Layout/TopBar.jsx';
import UploadDropzone from './components/Library/UploadDropzone.jsx';
import TrackList from './components/Library/TrackList.jsx';
import WaveformStage from './components/Waveform/WaveformStage.jsx';
import { getBlob } from './utils/db.js';

function StudioShell() {
  const { tracks, playlists, importFiles, addSlicedTrack, addAnnotation, updateAnnotation, deleteAnnotation, getTrackAnnotations } =
    useLibrary();
  const { pushToast } = useToast();
  const player = useAudioPlayer();

  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [currentTrackId, setCurrentTrackId] = useState(null);
  const [audioBuffer, setAudioBuffer] = useState(null);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const fileInputRef = useRef(null);

  const currentPlaylist = playlists.find((p) => p.id === selectedPlaylistId) || null;

  const visibleTracks = useMemo(() => {
    if (!currentPlaylist) return tracks;
    const idSet = new Set(currentPlaylist.trackIds);
    return tracks.filter((t) => idSet.has(t.id));
  }, [tracks, currentPlaylist]);

  const currentTrack = tracks.find((t) => t.id === currentTrackId) || null;
  const currentIndex = visibleTracks.findIndex((t) => t.id === currentTrackId);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < visibleTracks.length - 1;

  const loadAndPlay = async (track) => {
    if (track.id === currentTrackId) {
      player.isPlaying ? player.pause() : player.play();
      return;
    }
    const blob = await getBlob(track.id);
    if (!blob) {
      pushToast("Couldn't find that track's audio data.");
      return;
    }
    setAudioBuffer(null);
    const buffer = await player.loadTrack(blob);
    setAudioBuffer(buffer);
    setCurrentTrackId(track.id);
    player.play();
  };

  const handleFiles = async (fileList) => {
    const added = await importFiles(fileList, selectedPlaylistId);
    if (added.length) {
      pushToast(`Added ${added.length} track${added.length > 1 ? 's' : ''} to your library`);
    } else {
      pushToast('No supported audio files found in that selection');
    }
  };

  const handleExtractSlice = async (blob, name, duration) => {
    await addSlicedTrack(blob, name, duration, selectedPlaylistId);
    pushToast('Extracted selection as a new track');
  };

  const handleAddAnnotation = (time, text) => {
    if (!currentTrackId) return;
    addAnnotation(currentTrackId, time, text);
    pushToast('Note added to waveform');
  };

  useEffect(() => {
    document.title = currentTrack ? `${currentTrack.name} — Spectra` : 'Spectra — Audio Visualizer & Playlist Studio';
  }, [currentTrack]);

  const annotationsForTrack = currentTrackId ? getTrackAnnotations(currentTrackId) : [];

  return (
    <div className="app-shell" data-sidebar-open={isSidebarOpen}>
      <Sidebar selectedPlaylistId={selectedPlaylistId} onSelectPlaylist={setSelectedPlaylistId} isOpen={isSidebarOpen} />

      <div className="app-main">
        <TopBar
          title={currentPlaylist ? currentPlaylist.name : 'All tracks'}
          count={visibleTracks.length}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onUploadClick={() => fileInputRef.current?.click()}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => e.target.files?.length && handleFiles(e.target.files)}
        />

        <div className="app-main__scroll">
          <WaveformStage
            track={currentTrack}
            audioBuffer={audioBuffer}
            player={player}
            annotations={annotationsForTrack}
            onAddAnnotation={handleAddAnnotation}
            onUpdateAnnotation={updateAnnotation}
            onDeleteAnnotation={deleteAnnotation}
            onExtractSlice={handleExtractSlice}
            onPrev={() => hasPrev && loadAndPlay(visibleTracks[currentIndex - 1])}
            onNext={() => hasNext && loadAndPlay(visibleTracks[currentIndex + 1])}
            hasPrev={hasPrev}
            hasNext={hasNext}
          />

          <UploadDropzone onFiles={handleFiles} />

          <div>
            <div className="section-heading" style={{ marginBottom: 'var(--sp-3)' }}>
              <h3>{currentPlaylist ? currentPlaylist.name : 'All tracks'}</h3>
            </div>
            <TrackList
              tracks={visibleTracks}
              currentTrackId={currentTrackId}
              isPlaying={player.isPlaying}
              onPlayTrack={loadAndPlay}
              emptyHint={
                currentPlaylist
                  ? 'Add tracks to this playlist from the "All tracks" view.'
                  : 'Upload an MP3, WAV, or other audio file above to get started.'
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <LibraryProvider>
          <StudioShell />
        </LibraryProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

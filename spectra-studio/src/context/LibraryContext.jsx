import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { uid } from '../utils/format.js';
import { saveBlob, getBlob, deleteBlob } from '../utils/db.js';

const LibraryContext = createContext(null);

const KEYS = {
  tracks: 'spectra:tracks',
  playlists: 'spectra:playlists',
  annotations: 'spectra:annotations',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function readDuration(file) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const duration = audioBuffer.duration;
    ctx.close();
    return duration;
  } catch {
    return 0;
  }
}

export function LibraryProvider({ children }) {
  const [tracks, setTracks] = useState(() => loadJSON(KEYS.tracks, []));
  const [playlists, setPlaylists] = useState(() => loadJSON(KEYS.playlists, []));
  const [annotations, setAnnotations] = useState(() => loadJSON(KEYS.annotations, []));

  useEffect(() => {
    localStorage.setItem(KEYS.tracks, JSON.stringify(tracks));
  }, [tracks]);
  useEffect(() => {
    localStorage.setItem(KEYS.playlists, JSON.stringify(playlists));
  }, [playlists]);
  useEffect(() => {
    localStorage.setItem(KEYS.annotations, JSON.stringify(annotations));
  }, [annotations]);

  const importFiles = useCallback(async (fileList, targetPlaylistId) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac)$/i.test(f.name));
    const newTracks = [];
    for (const file of files) {
      const id = uid('track');
      const duration = await readDuration(file);
      await saveBlob(id, file);
      newTracks.push({
        id,
        name: file.name.replace(/\.[^/.]+$/, ''),
        duration,
        sizeBytes: file.size,
        addedAt: Date.now(),
      });
    }
    if (newTracks.length) {
      setTracks((prev) => [...prev, ...newTracks]);
      if (targetPlaylistId) {
        setPlaylists((prev) =>
          prev.map((p) =>
            p.id === targetPlaylistId ? { ...p, trackIds: [...p.trackIds, ...newTracks.map((t) => t.id)] } : p
          )
        );
      }
    }
    return newTracks;
  }, []);

  const addSlicedTrack = useCallback(async (blob, name, duration, sourcePlaylistId) => {
    const id = uid('track');
    await saveBlob(id, blob);
    const track = { id, name, duration, sizeBytes: blob.size, addedAt: Date.now(), derived: true };
    setTracks((prev) => [...prev, track]);
    if (sourcePlaylistId) {
      setPlaylists((prev) =>
        prev.map((p) => (p.id === sourcePlaylistId ? { ...p, trackIds: [...p.trackIds, id] } : p))
      );
    }
    return track;
  }, []);

  const deleteTrack = useCallback(async (trackId) => {
    setTracks((prev) => prev.filter((t) => t.id !== trackId));
    setPlaylists((prev) => prev.map((p) => ({ ...p, trackIds: p.trackIds.filter((id) => id !== trackId) })));
    setAnnotations((prev) => prev.filter((a) => a.trackId !== trackId));
    await deleteBlob(trackId);
  }, []);

  const createPlaylist = useCallback((name) => {
    const playlist = { id: uid('pl'), name: name.trim() || 'Untitled playlist', trackIds: [] };
    setPlaylists((prev) => [...prev, playlist]);
    return playlist;
  }, []);

  const renamePlaylist = useCallback((playlistId, name) => {
    setPlaylists((prev) => prev.map((p) => (p.id === playlistId ? { ...p, name } : p)));
  }, []);

  const deletePlaylist = useCallback((playlistId) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
  }, []);

  const addTrackToPlaylist = useCallback((trackId, playlistId) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId && !p.trackIds.includes(trackId) ? { ...p, trackIds: [...p.trackIds, trackId] } : p
      )
    );
  }, []);

  const removeTrackFromPlaylist = useCallback((trackId, playlistId) => {
    setPlaylists((prev) =>
      prev.map((p) => (p.id === playlistId ? { ...p, trackIds: p.trackIds.filter((id) => id !== trackId) } : p))
    );
  }, []);

  const addAnnotation = useCallback((trackId, time, text) => {
    const annotation = { id: uid('note'), trackId, time, text, createdAt: Date.now() };
    setAnnotations((prev) => [...prev, annotation]);
    return annotation;
  }, []);

  const updateAnnotation = useCallback((annotationId, text) => {
    setAnnotations((prev) => prev.map((a) => (a.id === annotationId ? { ...a, text } : a)));
  }, []);

  const deleteAnnotation = useCallback((annotationId) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== annotationId));
  }, []);

  const getTrackAnnotations = useCallback(
    (trackId) => annotations.filter((a) => a.trackId === trackId).sort((a, b) => a.time - b.time),
    [annotations]
  );

  const value = useMemo(
    () => ({
      tracks,
      playlists,
      annotations,
      importFiles,
      addSlicedTrack,
      deleteTrack,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      addAnnotation,
      updateAnnotation,
      deleteAnnotation,
      getTrackAnnotations,
    }),
    [
      tracks,
      playlists,
      annotations,
      importFiles,
      addSlicedTrack,
      deleteTrack,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      addAnnotation,
      updateAnnotation,
      deleteAnnotation,
      getTrackAnnotations,
    ]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}

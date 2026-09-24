import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { tracks as localTracks } from '../data/tracks.js'
import { useLibrary } from './LibraryContext.jsx'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const audioRef = useRef(null)
  const analyserRef = useRef(null)
  const audioCtxRef = useRef(null)
  const sourceRef = useRef(null)
  const objectUrlRef = useRef(null)

  // The queue is whatever list the user pressed play from (a playlist, a
  // search results list, etc.) — it can mix local catalog tracks and live
  // API tracks, since both share the same track-object shape.
  const [queue, setQueue] = useState(localTracks)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [showLyrics, setShowLyrics] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const { resolvePlayableSrc, isOnline, downloadedIds } = useLibrary()

  const currentTrack = queue[currentIndex] || null

  // Create the <audio> element once
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    audioRef.current = audio

    const onTime = () => setProgress(audio.currentTime)
    const onLoaded = () => setDuration(audio.duration || 0)
    const onEnd = () => playNextRef.current()

    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onLoaded)
    audio.addEventListener('ended', onEnd)

    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onLoaded)
      audio.removeEventListener('ended', onEnd)
      audio.pause()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Lazily wire up Web Audio graph for the equalizer visualizer
  const ensureAudioGraph = useCallback(() => {
    if (audioCtxRef.current) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioCtx()
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 128
    const source = ctx.createMediaElementSource(audioRef.current)
    source.connect(analyser)
    analyser.connect(ctx.destination)
    audioCtxRef.current = ctx
    analyserRef.current = analyser
    sourceRef.current = source
  }, [])

  const canPlay = useCallback((track) => isOnline || downloadedIds.has(track.id), [isOnline, downloadedIds])

  const loadTrack = useCallback(
    async (track, autoplay = true) => {
      if (!track) return
      setIsLoading(true)
      const playableSrc = await resolvePlayableSrc(track)
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
      if (playableSrc?.startsWith('blob:')) objectUrlRef.current = playableSrc

      const audio = audioRef.current
      audio.src = playableSrc || ''
      setProgress(0)
      ensureAudioGraph()
      if (audioCtxRef.current?.state === 'suspended') audioCtxRef.current.resume()

      if (autoplay && playableSrc) {
        try {
          await audio.play()
          setIsPlaying(true)
        } catch (err) {
          setIsPlaying(false)
        }
      }
      setIsLoading(false)
    },
    [resolvePlayableSrc, ensureAudioGraph]
  )

  // Load the very first track on mount without autoplay (browsers block it anyway)
  useEffect(() => {
    loadTrack(queue[0], false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  const play = useCallback(async () => {
    ensureAudioGraph()
    if (audioCtxRef.current?.state === 'suspended') await audioCtxRef.current.resume()
    try {
      await audioRef.current.play()
      setIsPlaying(true)
    } catch (err) {
      /* blocked until user gesture */
    }
  }, [ensureAudioGraph])

  const pause = useCallback(() => {
    audioRef.current.pause()
    setIsPlaying(false)
  }, [])

  const togglePlay = useCallback(() => {
    isPlaying ? pause() : play()
  }, [isPlaying, play, pause])

  // Play a track. `contextList`, if given, becomes the new queue (e.g. the
  // playlist or search results the track was clicked from) so next/prev
  // move through that same list.
  const playTrack = useCallback(
    (track, contextList) => {
      if (!canPlay(track)) return
      const list = contextList || queue
      const idx = list.findIndex((t) => t.id === track.id)
      setQueue(list)
      setCurrentIndex(idx === -1 ? 0 : idx)
      loadTrack(track, true)
    },
    [queue, loadTrack, canPlay]
  )

  const playNext = useCallback(() => {
    if (queue.length === 0) return
    for (let step = 1; step <= queue.length; step++) {
      const idx = (currentIndex + step) % queue.length
      const next = queue[idx]
      if (canPlay(next)) {
        setCurrentIndex(idx)
        loadTrack(next, true)
        return
      }
    }
  }, [queue, currentIndex, loadTrack, canPlay])

  // Keep a ref so the 'ended' listener (bound once on mount) always calls the latest version
  const playNextRef = useRef(() => {})
  useEffect(() => {
    playNextRef.current = playNext
  }, [playNext])

  const playPrev = useCallback(() => {
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0
      return
    }
    if (queue.length === 0) return
    const idx = (currentIndex - 1 + queue.length) % queue.length
    const prev = queue[idx]
    if (canPlay(prev)) {
      setCurrentIndex(idx)
      loadTrack(prev, true)
    }
  }, [queue, currentIndex, loadTrack, canPlay])

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time
    setProgress(time)
  }, [])

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        progress,
        duration,
        volume,
        setVolume,
        togglePlay,
        playTrack,
        playNext,
        playPrev,
        seek,
        showLyrics,
        setShowLyrics,
        analyserNode: analyserRef.current,
        isLoading,
        canPlay,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  return useContext(PlayerContext)
}

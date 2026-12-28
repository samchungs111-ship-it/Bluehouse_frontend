import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * useAudioPlayer
 * ---------------
 * Wraps the Web Audio API around a fully-decoded AudioBuffer (rather than an
 * <audio> element) so the app has sample-accurate access for the static
 * waveform, slicing, and looped-selection playback.
 *
 * Deliberately keeps high-frequency values (current playback time) OUT of
 * React state — they're exposed via getCurrentTime(), a plain function you
 * poll from a requestAnimationFrame loop. Only low-frequency, UI-relevant
 * booleans/numbers (isPlaying, duration, volume) live in useState.
 */
export function useAudioPlayer() {
  const audioCtxRef = useRef(null);
  const bufferRef = useRef(null);
  const sourceRef = useRef(null);
  const analyserRef = useRef(null);
  const gainRef = useRef(null);

  const startCtxTimeRef = useRef(0); // audioCtx.currentTime when playback last (re)started
  const offsetRef = useRef(0); // seconds into the buffer where playback last (re)started
  const loopRegionRef = useRef(null); // {start, end} or null

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);

  const ensureContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new Ctx();
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      const gain = audioCtxRef.current.createGain();
      gain.gain.value = volume;
      analyser.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      analyserRef.current = analyser;
      gainRef.current = gain;
    }
    return audioCtxRef.current;
  }, [volume]);

  const stopInternalSource = useCallback(() => {
    if (sourceRef.current) {
      try {
        sourceRef.current.onended = null;
        sourceRef.current.stop();
      } catch {
        /* already stopped */
      }
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
  }, []);

  /** Load and decode a Blob/File into the working AudioBuffer. */
  const loadTrack = useCallback(
    async (blob) => {
      const ctx = ensureContext();
      stopInternalSource();
      setIsPlaying(false);
      offsetRef.current = 0;
      loopRegionRef.current = null;
      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
      bufferRef.current = audioBuffer;
      setDuration(audioBuffer.duration);
      return audioBuffer;
    },
    [ensureContext, stopInternalSource]
  );

  const clearTrack = useCallback(() => {
    stopInternalSource();
    bufferRef.current = null;
    offsetRef.current = 0;
    loopRegionRef.current = null;
    setIsPlaying(false);
    setDuration(0);
  }, [stopInternalSource]);

  const getCurrentTime = useCallback(() => {
    if (!bufferRef.current) return 0;
    const ctx = audioCtxRef.current;
    if (!isPlaying || !ctx) return offsetRef.current;
    const elapsed = ctx.currentTime - startCtxTimeRef.current;
    let t = offsetRef.current + elapsed;
    const loop = loopRegionRef.current;
    const cap = loop ? loop.end : bufferRef.current.duration;
    if (t >= cap) t = loop ? loop.start : cap;
    return t;
  }, [isPlaying]);

  /** Internal: create + start a fresh BufferSourceNode from `fromSeconds`. */
  const startSource = useCallback(
    (fromSeconds) => {
      const ctx = ensureContext();
      const buffer = bufferRef.current;
      if (!buffer) return;
      stopInternalSource();

      const loop = loopRegionRef.current;
      const regionEnd = loop ? loop.end : buffer.duration;
      const clampedStart = Math.max(loop ? loop.start : 0, Math.min(fromSeconds, regionEnd - 0.01));
      const playDuration = Math.max(0.01, regionEnd - clampedStart);

      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(analyserRef.current);
      node.onended = () => {
        // Only treat as "finished" if this node is still the active one
        // (guards against stale callbacks from nodes we manually stopped).
        if (sourceRef.current === node) {
          if (loopRegionRef.current) {
            offsetRef.current = loopRegionRef.current.start;
            startSourceRef.current(loopRegionRef.current.start);
          } else {
            setIsPlaying(false);
            offsetRef.current = 0;
          }
        }
      };

      node.start(0, clampedStart, playDuration);
      sourceRef.current = node;
      startCtxTimeRef.current = ctx.currentTime;
      offsetRef.current = clampedStart;
      setIsPlaying(true);
    },
    [ensureContext, stopInternalSource]
  );

  // onended needs to call the *latest* startSource without creating a
  // circular dependency in useCallback — keep a ref pointer.
  const startSourceRef = useRef(startSource);
  useEffect(() => {
    startSourceRef.current = startSource;
  }, [startSource]);

  const play = useCallback(() => {
    const ctx = ensureContext();
    if (ctx.state === 'suspended') ctx.resume();
    if (!bufferRef.current) return;
    startSource(offsetRef.current);
  }, [ensureContext, startSource]);

  const pause = useCallback(() => {
    if (!isPlaying) return;
    offsetRef.current = getCurrentTime();
    stopInternalSource();
    setIsPlaying(false);
  }, [isPlaying, getCurrentTime, stopInternalSource]);

  const seek = useCallback(
    (seconds) => {
      const buffer = bufferRef.current;
      if (!buffer) return;
      const clamped = Math.max(0, Math.min(seconds, buffer.duration));
      if (isPlaying) {
        startSource(clamped);
      } else {
        offsetRef.current = clamped;
      }
    },
    [isPlaying, startSource]
  );

  const setLoopRegion = useCallback((region) => {
    loopRegionRef.current = region;
  }, []);

  const setVolume = useCallback((v) => {
    setVolumeState(v);
    if (gainRef.current) gainRef.current.gain.value = v;
  }, []);

  useEffect(() => () => {
    stopInternalSource();
    if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
  }, [stopInternalSource]);

  return {
    loadTrack,
    clearTrack,
    play,
    pause,
    seek,
    setLoopRegion,
    setVolume,
    getCurrentTime,
    isPlaying,
    duration,
    volume,
    analyserRef,
    bufferRef,
    audioCtxRef,
  };
}

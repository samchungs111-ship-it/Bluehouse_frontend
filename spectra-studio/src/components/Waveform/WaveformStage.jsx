import { useEffect, useMemo, useRef, useState } from 'react';
import { useAnimationFrame } from '../../hooks/useAnimationFrame.js';
import { computePeaks, drawWaveform, drawFrequencyBars } from '../../utils/waveform.js';
import { sliceAudioBuffer, audioBufferToWav } from '../../utils/wavEncoder.js';
import { formatTime, clamp } from '../../utils/format.js';
import {
  PlayIcon,
  PauseIcon,
  SkipBackIcon,
  SkipForwardIcon,
  VolumeIcon,
  WaveformIcon,
  BarsIcon,
  ScissorsIcon,
  MessagePlusIcon,
  CloseIcon,
} from '../UI/Icons.jsx';
import AddAnnotationDialog from '../Annotations/AddAnnotationDialog.jsx';
import AnnotationPopover from '../Annotations/AnnotationPopover.jsx';

const BUCKET_COUNT = 500;
const DRAG_THRESHOLD_PX = 5;

export default function WaveformStage({
  track,
  audioBuffer,
  player,
  annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onExtractSlice,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}) {
  const { isPlaying, duration, volume, play, pause, seek, setVolume, setLoopRegion, getCurrentTime, analyserRef, audioCtxRef } =
    player;

  const [mode, setMode] = useState('waveform'); // 'waveform' | 'frequency'
  const [selection, setSelection] = useState(null); // {start, end} seconds
  const [dragPreview, setDragPreview] = useState(null); // {startPct, endPct} while dragging
  const [openAnnotationId, setOpenAnnotationId] = useState(null);
  const [addNoteAt, setAddNoteAt] = useState(null);
  const [isLoopingSelection, setIsLoopingSelection] = useState(false);

  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const dragRef = useRef(null);
  const timeLabelRef = useRef(null);

  const peaks = useMemo(() => (audioBuffer ? computePeaks(audioBuffer, BUCKET_COUNT) : null), [audioBuffer]);

  // Reset per-track UI state when the loaded track changes.
  useEffect(() => {
    setSelection(null);
    setDragPreview(null);
    setOpenAnnotationId(null);
    setIsLoopingSelection(false);
    setLoopRegion(null);
    setMode('waveform');
  }, [track?.id, setLoopRegion]);

  const greyColor = useMemo(() => {
    if (typeof window === 'undefined') return '#888';
    return getComputedStyle(document.documentElement).getPropertyValue('--grey-track').trim() || '#888';
  }, [track?.id]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const t = getCurrentTime();

    if (timeLabelRef.current) timeLabelRef.current.textContent = formatTime(t);

    if (mode === 'waveform' && peaks) {
      const progress = duration > 0 ? t / duration : 0;
      drawWaveform(ctx, peaks, canvas.width, canvas.height, progress, greyColor);
    } else if (mode === 'frequency' && analyserRef.current) {
      const bufferLength = analyserRef.current.frequencyBinCount;
      const data = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(data);
      drawFrequencyBars(ctx, data, canvas.width, canvas.height);
    }
  };

  useAnimationFrame(draw, isPlaying || mode === 'frequency');

  // Static redraw whenever something changes but we're not animating.
  useEffect(() => {
    if (!isPlaying) draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peaks, mode, duration]);

  // Keep the canvas backing store crisp and sized to its container.
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(168 * dpr));
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peaks, mode]);

  const xToTime = (clientX) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
    return pct * duration;
  };

  const handlePointerDown = (e) => {
    if (!audioBuffer) return;
    dragRef.current = { startClientX: e.clientX, moved: false };
    wrapRef.current.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current || !audioBuffer) return;
    const dx = e.clientX - dragRef.current.startClientX;
    if (Math.abs(dx) > DRAG_THRESHOLD_PX) {
      dragRef.current.moved = true;
      const rect = wrapRef.current.getBoundingClientRect();
      const startPct = clamp((dragRef.current.startClientX - rect.left) / rect.width, 0, 1) * 100;
      const endPct = clamp((e.clientX - rect.left) / rect.width, 0, 1) * 100;
      setDragPreview({ startPct: Math.min(startPct, endPct), endPct: Math.max(startPct, endPct) });
    }
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current || !audioBuffer) return;
    if (dragRef.current.moved) {
      const startTime = xToTime(Math.min(dragRef.current.startClientX, e.clientX));
      const endTime = xToTime(Math.max(dragRef.current.startClientX, e.clientX));
      if (endTime - startTime > 0.15) {
        setSelection({ start: startTime, end: endTime });
        setIsLoopingSelection(false);
        setLoopRegion(null);
      }
    } else {
      seek(xToTime(e.clientX));
      setSelection(null);
      setIsLoopingSelection(false);
      setLoopRegion(null);
    }
    dragRef.current = null;
    setDragPreview(null);
    requestAnimationFrame(draw);
  };

  const clearSelection = () => {
    setSelection(null);
    setIsLoopingSelection(false);
    setLoopRegion(null);
  };

  const togglePlaySelection = () => {
    if (!selection) return;
    if (isLoopingSelection) {
      setLoopRegion(null);
      setIsLoopingSelection(false);
      pause();
    } else {
      setLoopRegion(selection);
      setIsLoopingSelection(true);
      seek(selection.start);
      play();
    }
    requestAnimationFrame(draw);
  };

  const extractSelection = () => {
    if (!selection || !audioBuffer || !audioCtxRef.current) return;
    const sliced = sliceAudioBuffer(audioCtxRef.current, audioBuffer, selection.start, selection.end);
    const blob = audioBufferToWav(sliced);
    onExtractSlice(blob, `${track.name} (slice)`, sliced.duration);
    clearSelection();
  };

  const handleTogglePlay = () => (isPlaying ? pause() : play());

  const handleAddNote = () => setAddNoteAt(getCurrentTime());

  if (!track) {
    return (
      <div className="stage">
        <div className="empty-state">
          <WaveformIcon size={30} />
          <h3>Nothing loaded yet</h3>
          <p>Pick a track from the list below, or upload something new, to see its waveform here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="stage">
      <div className="stage__header">
        <div className="stage__now-playing">
          <div className="stage__eyebrow">Now viewing</div>
          <div className="stage__track-name">{track.name}</div>
        </div>
        <div className="stage__mode-toggle">
          <button
            className={`stage__mode-btn ${mode === 'waveform' ? 'is-active' : ''}`}
            onClick={() => setMode('waveform')}
          >
            <WaveformIcon size={14} /> Waveform
          </button>
          <button
            className={`stage__mode-btn ${mode === 'frequency' ? 'is-active' : ''}`}
            onClick={() => setMode('frequency')}
          >
            <BarsIcon size={14} /> Spectrum
          </button>
        </div>
      </div>

      <div
        className="waveform-wrap"
        ref={wrapRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <canvas
          className={`waveform-canvas ${mode === 'frequency' ? 'waveform-canvas--freq' : ''}`}
          ref={canvasRef}
        />
        {!peaks && <div className="waveform-empty">Decoding audio…</div>}

        {dragPreview && (
          <div
            className="selection-region"
            style={{ left: `${dragPreview.startPct}%`, width: `${dragPreview.endPct - dragPreview.startPct}%` }}
          />
        )}
        {!dragPreview && selection && duration > 0 && (
          <div
            className="selection-region"
            style={{
              left: `${(selection.start / duration) * 100}%`,
              width: `${((selection.end - selection.start) / duration) * 100}%`,
            }}
          />
        )}

        {duration > 0 &&
          annotations.map((a) => (
            <div key={a.id} className="annotation-flag" style={{ left: `${(a.time / duration) * 100}%` }}>
              <div
                className="annotation-flag__dot"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenAnnotationId(a.id === openAnnotationId ? null : a.id);
                }}
                title={a.text}
              />
              {openAnnotationId === a.id && (
                <AnnotationPopover
                  annotation={a}
                  leftPercent={50}
                  onUpdate={(text) => onUpdateAnnotation(a.id, text)}
                  onDelete={() => {
                    onDeleteAnnotation(a.id);
                    setOpenAnnotationId(null);
                  }}
                  onClose={() => setOpenAnnotationId(null)}
                />
              )}
            </div>
          ))}
      </div>

      <div className="stage__scrub-labels">
        <span className="mono" ref={timeLabelRef}>0:00</span>
        <span className="mono">{formatTime(duration)}</span>
      </div>

      {selection && (
        <div className="selection-toolbar">
          <ScissorsIcon size={15} />
          <span>
            Selection <strong>{formatTime(selection.start)} – {formatTime(selection.end)}</strong> (
            {formatTime(selection.end - selection.start)})
          </span>
          <div className="spacer" />
          <button className="btn btn--sm btn--ghost" onClick={togglePlaySelection}>
            {isLoopingSelection ? 'Stop loop' : 'Loop selection'}
          </button>
          <button className="btn btn--sm btn--primary" onClick={extractSelection}>
            Extract as new track
          </button>
          <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={clearSelection} aria-label="Clear selection">
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      <div className="transport">
        <div className="transport__group">
          <button className="icon-btn" onClick={onPrev} disabled={!hasPrev} aria-label="Previous track">
            <SkipBackIcon size={17} />
          </button>
          <button className="icon-btn icon-btn--play" onClick={handleTogglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
          </button>
          <button className="icon-btn" onClick={onNext} disabled={!hasNext} aria-label="Next track">
            <SkipForwardIcon size={17} />
          </button>
        </div>

        <button className="btn btn--ghost btn--sm" onClick={handleAddNote}>
          <MessagePlusIcon size={15} />
          Add note
        </button>

        <div className="spacer" />

        <div className="transport__group">
          <VolumeIcon size={16} color="var(--text-muted)" />
          <input
            className="volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Volume"
          />
        </div>
      </div>

      {addNoteAt !== null && (
        <AddAnnotationDialog
          time={addNoteAt}
          onSave={(text) => onAddAnnotation(addNoteAt, text)}
          onClose={() => setAddNoteAt(null)}
        />
      )}
    </div>
  );
}

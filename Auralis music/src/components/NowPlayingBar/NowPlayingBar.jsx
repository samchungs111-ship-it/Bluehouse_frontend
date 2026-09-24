import './NowPlayingBar.css'
import { usePlayer } from '../../context/PlayerContext.jsx'
import { useLibrary } from '../../context/LibraryContext.jsx'
import Equalizer from '../Equalizer/Equalizer.jsx'

function formatTime(sec = 0) {
  if (!isFinite(sec)) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function NowPlayingBar() {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    progress,
    duration,
    seek,
    volume,
    setVolume,
    showLyrics,
    setShowLyrics,
  } = usePlayer()
  const { likedIds, toggleLiked, downloadedIds } = useLibrary()

  if (!currentTrack) return null
  const liked = likedIds.has(currentTrack.id)
  const downloaded = downloadedIds.has(currentTrack.id)
  const pct = duration ? (progress / duration) * 100 : 0

  return (
    <footer className="nowplaying">
      <div className="nowplaying__track">
        {currentTrack.artwork ? (
          <img className="nowplaying__art" src={currentTrack.artwork} alt="" />
        ) : (
          <div className={`nowplaying__art nowplaying__art--${currentTrack.color}`} />
        )}
        <div className="nowplaying__meta">
          <p className="nowplaying__title">{currentTrack.title}</p>
          <p className="nowplaying__artist">
            {currentTrack.artist}
            {downloaded && <span className="nowplaying__offline-badge">Offline ready</span>}
          </p>
        </div>
        <button
          className={`nowplaying__like ${liked ? 'is-active' : ''}`}
          onClick={() => toggleLiked(currentTrack.id)}
          aria-label={liked ? 'Unlike' : 'Like'}
        >
          <HeartIcon filled={liked} />
        </button>
      </div>

      <div className="nowplaying__center">
        <div className="nowplaying__controls">
          <button className="nowplaying__ctrl" onClick={playPrev} aria-label="Previous">
            <PrevIcon />
          </button>
          <button className="nowplaying__playbtn" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className="nowplaying__ctrl" onClick={playNext} aria-label="Next">
            <NextIcon />
          </button>
        </div>
        <div className="nowplaying__seekrow">
          <span className="nowplaying__time">{formatTime(progress)}</span>
          <input
            className="nowplaying__seek"
            type="range"
            min="0"
            max={duration || 0}
            value={progress}
            onChange={(e) => seek(Number(e.target.value))}
            style={{ '--pct': `${pct}%` }}
            aria-label="Seek"
          />
          <span className="nowplaying__time">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="nowplaying__right">
        <div className="nowplaying__eq" title="Equalizer">
          <Equalizer compact />
        </div>
        <button
          className={`nowplaying__lyricsbtn ${showLyrics ? 'is-active' : ''}`}
          onClick={() => setShowLyrics(!showLyrics)}
        >
          Lyrics
        </button>
        <div className="nowplaying__volume">
          <VolumeIcon muted={volume === 0} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ '--pct': `${volume * 100}%` }}
            aria-label="Volume"
          />
        </div>
      </div>
    </footer>
  )
}

function PlayIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5v13l11-6.5z" /></svg>
}
function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}
function PrevIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 5h2v14H6zM19 5 9 12l10 7z" />
    </svg>
  )
}
function NextIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 5h2v14h-2zM5 5l10 7-10 7z" />
    </svg>
  )
}
function HeartIcon({ filled }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
      <path d="M12 20s-7.5-4.6-10-9.3C.5 7 2.3 4 5.6 4 8 4 10 5.5 12 8c2-2.5 4-4 6.4-4 3.3 0 5.1 3 3.6 6.7C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" />
    </svg>
  )
}
function VolumeIcon({ muted }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4Z" strokeLinejoin="round" />
      {!muted && <path d="M16.5 9a4 4 0 0 1 0 6" strokeLinecap="round" />}
    </svg>
  )
}

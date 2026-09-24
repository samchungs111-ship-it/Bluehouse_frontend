import './TrackRow.css'
import { usePlayer } from '../../context/PlayerContext.jsx'
import { useLibrary } from '../../context/LibraryContext.jsx'

function formatTime(sec = 0) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function TrackRow({ track, index, queue }) {
  const { currentTrack, isPlaying, playTrack, togglePlay, canPlay } = usePlayer()
  const { likedIds, toggleLiked, downloadedIds, downloadingIds, downloadTrack, removeDownload, isOnline } = useLibrary()

  const isCurrent = currentTrack?.id === track.id
  const liked = likedIds.has(track.id)
  const downloaded = downloadedIds.has(track.id)
  const downloading = downloadingIds.has(track.id)
  const playable = canPlay(track)

  const handlePlay = () => {
    if (isCurrent) togglePlay()
    else playTrack(track, queue)
  }

  return (
    <div className={`trackrow ${isCurrent ? 'is-current' : ''} ${!playable ? 'is-disabled' : ''}`}>
      <button className="trackrow__playcell" onClick={handlePlay} disabled={!playable} aria-label={isCurrent && isPlaying ? 'Pause' : 'Play'}>
        <span className="trackrow__index">{index}</span>
        <span className="trackrow__playicon">
          {isCurrent && isPlaying ? <PauseIcon /> : <PlayIcon />}
        </span>
      </button>

      {track.artwork ? (
        <img className="trackrow__art" src={track.artwork} alt="" />
      ) : (
        <div className={`trackrow__art trackrow__art--${track.color}`} />
      )}

      <div className="trackrow__info">
        <p className="trackrow__title">
          {track.title}
          {track.previewOnly && <span className="trackrow__preview-tag">Preview</span>}
        </p>
        <p className="trackrow__artist">{track.artist}</p>
      </div>

      <p className="trackrow__album">{track.album}</p>

      {!isOnline && !downloaded && (
        <span className="trackrow__offline-tag">Needs Wi-Fi</span>
      )}

      <button
        className={`trackrow__iconbtn ${liked ? 'is-active' : ''}`}
        onClick={() => toggleLiked(track.id)}
        aria-label={liked ? 'Unlike' : 'Like'}
      >
        <HeartIcon filled={liked} />
      </button>

      <button
        className={`trackrow__iconbtn ${downloaded ? 'is-active-green' : ''}`}
        onClick={() => (downloaded ? removeDownload(track.id) : downloadTrack(track))}
        disabled={downloading || !isOnline && !downloaded}
        aria-label={downloaded ? 'Remove download' : 'Download for offline'}
        title={downloaded ? 'Downloaded — tap to remove' : 'Download for offline'}
      >
        {downloading ? <SpinnerIcon /> : <DownloadIcon filled={downloaded} />}
      </button>

      <span className="trackrow__duration">{formatTime(track.duration)}</span>
    </div>
  )
}

function PlayIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 5.5v13l11-6.5z" />
    </svg>
  )
}
function PauseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}
function HeartIcon({ filled }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
      <path
        d="M12 20s-7.5-4.6-10-9.3C.5 7 2.3 4 5.6 4 8 4 10 5.5 12 8c2-2.5 4-4 6.4-4 3.3 0 5.1 3 3.6 6.7C19.5 15.4 12 20 12 20Z"
        strokeLinejoin="round"
      />
    </svg>
  )
}
function DownloadIcon({ filled }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      {filled ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none" />
          <path d="M8.5 12.5l2.5 2.5 4.5-5" stroke="var(--bg-raised)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M12 4v11" strokeLinecap="round" />
          <path d="m7.5 11 4.5 4.5L16.5 11" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 19.5h14" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
function SpinnerIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spin">
      <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
    </svg>
  )
}

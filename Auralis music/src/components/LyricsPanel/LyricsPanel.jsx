import { useEffect, useRef } from 'react'
import './LyricsPanel.css'
import { usePlayer } from '../../context/PlayerContext.jsx'

export default function LyricsPanel() {
  const { currentTrack, progress, seek, showLyrics, setShowLyrics } = usePlayer()
  const containerRef = useRef(null)
  const activeRef = useRef(null)

  const lyrics = currentTrack?.lyrics || []
  const activeIndex = lyrics.reduce((acc, [time], i) => (progress >= time ? i : acc), -1)

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [activeIndex])

  if (!showLyrics) return null

  return (
    <aside className="lyrics" aria-label="Synced lyrics">
      <div className="lyrics__header">
        <div>
          <p className="lyrics__eyebrow">Now singing</p>
          <h3 className="lyrics__title">{currentTrack?.title}</h3>
        </div>
        <button className="lyrics__close" onClick={() => setShowLyrics(false)} aria-label="Close lyrics">
          ×
        </button>
      </div>
      <div className="lyrics__scroll" ref={containerRef}>
        {lyrics.length === 0 && <p className="lyrics__empty">No lyrics available for this track.</p>}
        {lyrics.map(([time, line], i) => (
          <button
            key={i}
            ref={i === activeIndex ? activeRef : null}
            className={`lyrics__line ${i === activeIndex ? 'is-active' : ''}`}
            onClick={() => seek(time)}
          >
            {line}
          </button>
        ))}
      </div>
    </aside>
  )
}

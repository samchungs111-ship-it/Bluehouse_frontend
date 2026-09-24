import './TrackList.css'
import TrackRow from '../TrackRow/TrackRow.jsx'

export default function TrackList({ tracks, title, description }) {
  return (
    <section className="tracklist">
      {title && (
        <div className="tracklist__header">
          <h2 className="tracklist__title">{title}</h2>
          {description && <p className="tracklist__desc">{description}</p>}
        </div>
      )}
      <div className="tracklist__columns">
        <span></span>
        <span></span>
        <span>Title</span>
        <span>Album</span>
        <span></span>
        <span></span>
        <span></span>
        <span>Time</span>
      </div>
      <div className="tracklist__rows">
        {tracks.map((track, i) => (
          <TrackRow key={track.id} track={track} index={i + 1} queue={tracks} />
        ))}
        {tracks.length === 0 && <p className="tracklist__empty">Nothing here yet.</p>}
      </div>
    </section>
  )
}

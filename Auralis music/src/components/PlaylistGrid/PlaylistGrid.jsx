import './PlaylistGrid.css'

export default function PlaylistGrid({ playlists, onSelect, activeId }) {
  return (
    <div className="playlistgrid">
      {playlists.map((pl) => (
        <button
          key={pl.id}
          className={`playlistgrid__card playlistgrid__card--${pl.color} ${activeId === pl.id ? 'is-active' : ''}`}
          onClick={() => onSelect(pl.id)}
        >
          <div className="playlistgrid__art" />
          <div className="playlistgrid__body">
            <p className="playlistgrid__title">{pl.title}</p>
            <p className="playlistgrid__desc">{pl.description}</p>
          </div>
        </button>
      ))}
    </div>
  )
}

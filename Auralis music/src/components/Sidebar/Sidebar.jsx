import './Sidebar.css'
import { playlists } from '../../data/tracks.js'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'search', label: 'Search', icon: SearchIcon },
  { id: 'library', label: 'Your library', icon: LibraryIcon },
]

export default function Sidebar({ view, setView, playingPlaylistId, onSelectPlaylist }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__mark" aria-hidden="true">
          <BrandMark />
        </span>
        <span className="sidebar__wordmark">Auralis</span>
      </div>

      <nav className="sidebar__nav" aria-label="Main">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar__navitem ${view === id ? 'is-active' : ''}`}
            onClick={() => setView(id)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar__section">
        <p className="sidebar__heading">Playlists</p>
        <ul className="sidebar__playlists">
          {playlists.map((pl) => (
            <li key={pl.id}>
              <button
                className={`sidebar__playlist ${playingPlaylistId === pl.id ? 'is-active' : ''}`}
                onClick={() => onSelectPlaylist(pl.id)}
              >
                <span className={`sidebar__dot sidebar__dot--${pl.color}`} />
                {pl.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
      <rect width="64" height="64" rx="16" fill="var(--grey-950)" />
      <circle cx="26" cy="46" r="6" fill="var(--purple)" />
      <circle cx="44" cy="42" r="6" fill="var(--blue)" />
      <path d="M26 46V22l24-4v20" stroke="var(--green)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 11.5 12 4l8 7.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 0 0 1 1h4v-6h2v6h4a1 1 0 0 0 1-1v-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.3-4.3" strokeLinecap="round" />
    </svg>
  )
}
function LibraryIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="6" height="16" rx="1.5" />
      <rect x="14" y="7" width="6" height="13" rx="1.5" />
    </svg>
  )
}

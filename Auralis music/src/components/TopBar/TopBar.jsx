import './TopBar.css'
import { useTheme } from '../../context/ThemeContext.jsx'
import { useLibrary } from '../../context/LibraryContext.jsx'

export default function TopBar({ query, setQuery, view }) {
  const { theme, toggleTheme } = useTheme()
  const { isOnline } = useLibrary()

  return (
    <header className="topbar">
      {view === 'search' ? (
        <div className="topbar__search">
          <SearchIcon />
          <input
            autoFocus
            type="text"
            placeholder="Search songs, artists, albums"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      ) : (
        <h1 className="topbar__title">{view === 'home' ? 'Good listening' : 'Your library'}</h1>
      )}

      <div className="topbar__actions">
        <span className={`topbar__status ${isOnline ? 'is-online' : 'is-offline'}`}>
          <span className="topbar__status-dot" />
          {isOnline ? 'Streaming' : 'Offline'}
        </span>

        <button
          className="topbar__theme"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  )
}

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.3-4.3" strokeLinecap="round" />
    </svg>
  )
}
function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="4.5" />
      <path
        strokeLinecap="round"
        d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"
      />
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" strokeLinejoin="round" />
    </svg>
  )
}

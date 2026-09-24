import { useState } from 'react'
import './App.css'
import Sidebar from './components/Sidebar/Sidebar.jsx'
import TopBar from './components/TopBar/TopBar.jsx'
import NowPlayingBar from './components/NowPlayingBar/NowPlayingBar.jsx'
import LyricsPanel from './components/LyricsPanel/LyricsPanel.jsx'
import StatusBanner from './components/StatusBanner/StatusBanner.jsx'
import Home from './pages/Home.jsx'
import Search from './pages/Search.jsx'
import Library from './pages/Library.jsx'
import { usePlayer } from './context/PlayerContext.jsx'

export default function App() {
  const [view, setView] = useState('home')
  const [query, setQuery] = useState('')
  const [activePlaylistId, setActivePlaylistId] = useState(null)
  const { showLyrics } = usePlayer()

  const handleSelectPlaylist = (id) => {
    setActivePlaylistId((prev) => (prev === id ? null : id))
    setView('home')
  }

  return (
    <div className="app">
      <div className="app__body">
        <Sidebar
          view={view}
          setView={setView}
          playingPlaylistId={activePlaylistId}
          onSelectPlaylist={handleSelectPlaylist}
        />

        <div className="app__main">
          <TopBar query={query} setQuery={setQuery} view={view} />
          <StatusBanner />
          <div className="app__content">
            <div className="app__scroll">
              {view === 'home' && (
                <Home activePlaylistId={activePlaylistId} onSelectPlaylist={handleSelectPlaylist} />
              )}
              {view === 'search' && <Search query={query} />}
              {view === 'library' && <Library />}
            </div>
            {showLyrics && <LyricsPanel />}
          </div>
        </div>
      </div>

      <NowPlayingBar />
    </div>
  )
}

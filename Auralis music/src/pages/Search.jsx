import { useEffect, useState } from 'react'
import { tracks as localTracks } from '../data/tracks.js'
import { searchOnline } from '../services/musicApi.js'
import TrackList from '../components/TrackList/TrackList.jsx'
import { useLibrary } from '../context/LibraryContext.jsx'

export default function Search({ query }) {
  const { isOnline } = useLibrary()
  const q = query.trim().toLowerCase()

  const localResults = q
    ? localTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q)
      )
    : localTracks

  const [onlineResults, setOnlineResults] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error | offline

  // Debounce the live search so we're not firing a request on every keystroke.
  useEffect(() => {
    if (!q) {
      setOnlineResults([])
      setStatus('idle')
      return
    }
    if (!isOnline) {
      setStatus('offline')
      return
    }

    const controller = new AbortController()
    setStatus('loading')
    const timer = setTimeout(async () => {
      try {
        const results = await searchOnline(query, { signal: controller.signal })
        setOnlineResults(results)
        setStatus('done')
      } catch (err) {
        if (err.name !== 'AbortError') setStatus('error')
      }
    }, 400)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, q, isOnline])

  return (
    <div className="page">
      <TrackList
        tracks={localResults}
        title="From your library"
        description={q ? `${localResults.length} match${localResults.length === 1 ? '' : 'es'}` : 'Start typing to search'}
      />

      {q && (
        <section className="search-online">
          <div className="search-online__header">
            <h2 className="search-online__title">From the web</h2>
            <p className="search-online__desc">
              {status === 'loading' && 'Searching…'}
              {status === 'done' && `${onlineResults.length} result${onlineResults.length === 1 ? '' : 's'} · 30-second previews`}
              {status === 'error' && "Couldn't reach the search service — try again."}
              {status === 'offline' && 'Connect to the internet to search the full catalog.'}
            </p>
          </div>
          {status === 'done' && <TrackList tracks={onlineResults} />}
        </section>
      )}
    </div>
  )
}

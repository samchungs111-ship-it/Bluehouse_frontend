import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { saveTrackOffline, removeTrackOffline, listOfflineIds, getOfflineTrack } from '../hooks/useOfflineStorage.js'

const LibraryContext = createContext(null)

export function LibraryProvider({ children }) {
  const [likedIds, setLikedIds] = useState(() => {
    const saved = localStorage.getItem('auralis-liked')
    return saved ? new Set(JSON.parse(saved)) : new Set()
  })
  const [downloadedIds, setDownloadedIds] = useState(new Set())
  const [downloadingIds, setDownloadingIds] = useState(new Set())
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    listOfflineIds().then((ids) => setDownloadedIds(new Set(ids)))
  }, [])

  useEffect(() => {
    const goOnline = () => setIsOnline(true)
    const goOffline = () => setIsOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('auralis-liked', JSON.stringify([...likedIds]))
  }, [likedIds])

  const toggleLiked = useCallback((id) => {
    setLikedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const downloadTrack = useCallback(async (track) => {
    if (!track?.src || downloadedIds.has(track.id) || downloadingIds.has(track.id)) return
    setDownloadingIds((prev) => new Set(prev).add(track.id))
    try {
      const res = await fetch(track.src)
      const blob = await res.blob()
      await saveTrackOffline(track.id, blob)
      setDownloadedIds((prev) => new Set(prev).add(track.id))
    } catch (err) {
      // Common cause: the source (e.g. an external preview URL) doesn't allow
      // cross-origin fetch. The track will still stream fine, just can't be cached.
      console.error('Download failed', err)
    } finally {
      setDownloadingIds((prev) => {
        const next = new Set(prev)
        next.delete(track.id)
        return next
      })
    }
  }, [downloadedIds, downloadingIds])

  const removeDownload = useCallback(async (id) => {
    await removeTrackOffline(id)
    setDownloadedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  const resolvePlayableSrc = useCallback(async (track) => {
    if (!track) return null
    if (downloadedIds.has(track.id)) {
      const record = await getOfflineTrack(track.id)
      if (record?.blob) return URL.createObjectURL(record.blob)
    }
    return track.src
  }, [downloadedIds])

  return (
    <LibraryContext.Provider
      value={{
        likedIds,
        toggleLiked,
        downloadedIds,
        downloadingIds,
        downloadTrack,
        removeDownload,
        resolvePlayableSrc,
        isOnline,
      }}
    >
      {children}
    </LibraryContext.Provider>
  )
}

export function useLibrary() {
  return useContext(LibraryContext)
}

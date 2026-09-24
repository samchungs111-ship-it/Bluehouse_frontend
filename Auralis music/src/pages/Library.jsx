import { tracks } from '../data/tracks.js'
import { useLibrary } from '../context/LibraryContext.jsx'
import TrackList from '../components/TrackList/TrackList.jsx'

export default function Library() {
  const { likedIds, downloadedIds } = useLibrary()
  const liked = tracks.filter((t) => likedIds.has(t.id))
  const downloaded = tracks.filter((t) => downloadedIds.has(t.id))

  return (
    <div className="page">
      <TrackList tracks={liked} title="Liked songs" description={`${liked.length} song${liked.length === 1 ? '' : 's'}`} />
      <TrackList
        tracks={downloaded}
        title="Downloaded"
        description="Available without a connection"
      />
    </div>
  )
}

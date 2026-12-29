import { tracks, playlists, getTrack } from '../data/tracks.js'
import PlaylistGrid from '../components/PlaylistGrid/PlaylistGrid.jsx'
import TrackList from '../components/TrackList/TrackList.jsx'

export default function Home({ activePlaylistId, onSelectPlaylist }) {
  const activePlaylist = playlists.find((p) => p.id === activePlaylistId)
  const playlistTracks = activePlaylist ? activePlaylist.trackIds.map(getTrack) : tracks

  return (
    <div className="page">
      <PlaylistGrid playlists={playlists} onSelect={onSelectPlaylist} activeId={activePlaylistId} />
      <TrackList
        tracks={playlistTracks}
        title={activePlaylist ? activePlaylist.title : 'All songs'}
        description={activePlaylist ? activePlaylist.description : 'Everything in the Auralis catalog:'}
      />
    </div>
  )
}

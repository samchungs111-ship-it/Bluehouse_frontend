import { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext.jsx';
import { formatTime } from '../../utils/format.js';
import { PlayIcon, PauseIcon, TrashIcon, ListMusicIcon } from '../UI/Icons.jsx';
import AddToPlaylistDialog from './AddToPlaylistDialog.jsx';

export default function TrackList({ tracks, currentTrackId, isPlaying, onPlayTrack, emptyHint }) {
  const { deleteTrack } = useLibrary();
  const [managingTrack, setManagingTrack] = useState(null);

  if (tracks.length === 0) {
    return (
      <div className="empty-state">
        <ListMusicIcon size={30} />
        <h3>No tracks here yet</h3>
        <p>{emptyHint}</p>
      </div>
    );
  }

  return (
    <div className="track-list">
      {tracks.map((track, i) => {
        const isActive = track.id === currentTrackId;
        return (
          <div className={`track-row ${isActive ? 'is-active' : ''}`} key={track.id}>
            <div className="track-row__index">
              {isActive && isPlaying ? <PauseIconMini /> : i + 1}
            </div>
            <button className="track-row__main" onClick={() => onPlayTrack(track)}>
              <span className="track-row__name">{track.name}</span>
              <span className="track-row__meta">
                {track.derived ? 'Extracted slice · ' : ''}
                Added {new Date(track.addedAt).toLocaleDateString()}
              </span>
            </button>
            <span className="track-row__duration">{formatTime(track.duration)}</span>
            <div className="track-row__actions">
              <button
                className="icon-btn"
                onClick={() => onPlayTrack(track)}
                aria-label={isActive && isPlaying ? 'Pause' : 'Play'}
              >
                {isActive && isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
              </button>
              <button className="icon-btn" onClick={() => setManagingTrack(track)} aria-label="Add to playlist">
                <ListMusicIcon size={15} />
              </button>
              <button
                className="icon-btn"
                onClick={() => {
                  if (window.confirm(`Delete "${track.name}" from your library?`)) deleteTrack(track.id);
                }}
                aria-label="Delete track"
              >
                <TrashIcon size={15} />
              </button>
            </div>
          </div>
        );
      })}
      {managingTrack && <AddToPlaylistDialog track={managingTrack} onClose={() => setManagingTrack(null)} />}
    </div>
  );
}

function PauseIconMini() {
  return <PauseIcon size={13} />;
}

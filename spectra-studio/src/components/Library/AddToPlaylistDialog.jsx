import Dialog from '../UI/Dialog.jsx';
import { useLibrary } from '../../context/LibraryContext.jsx';

export default function AddToPlaylistDialog({ track, onClose }) {
  const { playlists, addTrackToPlaylist, removeTrackFromPlaylist } = useLibrary();

  const toggle = (playlist) => {
    const has = playlist.trackIds.includes(track.id);
    if (has) removeTrackFromPlaylist(track.id, playlist.id);
    else addTrackToPlaylist(track.id, playlist.id);
  };

  return (
    <Dialog title={`Add "${track.name}" to playlist`} onClose={onClose}>
      {playlists.length === 0 ? (
        <p style={{ color: 'var(--text-faint)', fontSize: 'var(--fs-sm)', marginBottom: 'var(--sp-4)' }}>
          You don&apos;t have any playlists yet. Create one from the sidebar first.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'var(--sp-4)' }}>
          {playlists.map((pl) => {
            const checked = pl.trackIds.includes(track.id);
            return (
              <label
                key={pl.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: checked ? 'var(--c-purple-soft)' : 'var(--surface-2)',
                  fontSize: 'var(--fs-sm)',
                  cursor: 'pointer',
                }}
              >
                <input type="checkbox" checked={checked} onChange={() => toggle(pl)} />
                {pl.name}
              </label>
            );
          })}
        </div>
      )}
      <div className="dialog__actions">
        <button className="btn btn--primary" onClick={onClose}>
          Done
        </button>
      </div>
    </Dialog>
  );
}

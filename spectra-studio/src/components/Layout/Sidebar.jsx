import { useEffect, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext.jsx';
import ThemeToggle from '../UI/ThemeToggle.jsx';
import Dialog from '../UI/Dialog.jsx';
import { LibraryIcon, ListMusicIcon, PlusIcon } from '../UI/Icons.jsx';
import { estimateStorageUsage } from '../../utils/db.js';
import { formatBytes } from '../../utils/format.js';

const PALETTE_DOTS = ['#ff5470', '#9b6bff', '#4c8dff', '#2ed4a0'];

export default function Sidebar({ selectedPlaylistId, onSelectPlaylist, isOpen }) {
  const { tracks, playlists, createPlaylist, deletePlaylist } = useLibrary();
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);
  const [newName, setNewName] = useState('');
  const [storage, setStorage] = useState({ usage: 0, quota: 0 });

  useEffect(() => {
    estimateStorageUsage().then(setStorage);
  }, [tracks]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (newName.trim()) {
      const pl = createPlaylist(newName);
      onSelectPlaylist(pl.id);
    }
    setNewName('');
    setShowNewPlaylist(false);
  };

  return (
    <aside className="sidebar" data-open={isOpen}>
      <div className="sidebar__brand">
        <svg className="sidebar__mark" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="var(--surface-2)" />
          <g strokeLinecap="round" strokeWidth="6">
            <line x1="14" y1="40" x2="14" y2="24" stroke="#ff5470" />
            <line x1="25" y1="46" x2="25" y2="18" stroke="#9b6bff" />
            <line x1="36" y1="50" x2="36" y2="14" stroke="#4c8dff" />
            <line x1="47" y1="42" x2="47" y2="22" stroke="#2ed4a0" />
            <line x1="58" y1="36" x2="58" y2="28" stroke="#9aa0ae" />
          </g>
        </svg>
        <div>
          <div className="sidebar__title">Spectra</div>
          <div className="sidebar__subtitle">Waveform Studio</div>
        </div>
      </div>

      <div className="sidebar__section">
        <button
          className={`nav-item ${selectedPlaylistId === null ? 'is-active' : ''}`}
          onClick={() => onSelectPlaylist(null)}
        >
          <LibraryIcon size={16} />
          All tracks
          <span className="nav-item__count">{tracks.length}</span>
        </button>
      </div>

      <div className="sidebar__section sidebar__section--scroll">
        <div className="sidebar__label">
          Playlists
          <button className="icon-btn" style={{ width: 24, height: 24 }} onClick={() => setShowNewPlaylist(true)} aria-label="New playlist">
            <PlusIcon size={14} />
          </button>
        </div>
        {playlists.map((pl, i) => (
          <button
            key={pl.id}
            className={`nav-item ${selectedPlaylistId === pl.id ? 'is-active' : ''}`}
            onClick={() => onSelectPlaylist(pl.id)}
            onDoubleClick={() => {
              if (window.confirm(`Delete playlist "${pl.name}"? Tracks stay in your library.`)) {
                deletePlaylist(pl.id);
                if (selectedPlaylistId === pl.id) onSelectPlaylist(null);
              }
            }}
            title="Double-click to delete"
          >
            <span className="nav-item__dot" style={{ background: PALETTE_DOTS[i % PALETTE_DOTS.length] }} />
            {pl.name}
            <span className="nav-item__count">{pl.trackIds.length}</span>
          </button>
        ))}
        {playlists.length === 0 && (
          <button className="nav-item" onClick={() => setShowNewPlaylist(true)} style={{ color: 'var(--text-faint)' }}>
            <ListMusicIcon size={16} />
            Create your first playlist
          </button>
        )}
      </div>

      <div className="sidebar__footer">
        <div className="storage-meter">
          Local storage <br />
          <strong>{formatBytes(storage.usage)}</strong> used
        </div>
        <ThemeToggle />
      </div>

      {showNewPlaylist && (
        <Dialog title="New playlist" onClose={() => setShowNewPlaylist(false)}>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="playlist-name">Playlist name</label>
              <input
                id="playlist-name"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Late night mixes"
              />
            </div>
            <div className="dialog__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setShowNewPlaylist(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Create playlist
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </aside>
  );
}

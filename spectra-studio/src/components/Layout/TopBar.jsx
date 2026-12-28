import { MenuIcon, UploadIcon } from '../UI/Icons.jsx';

export default function TopBar({ title, count, onToggleSidebar, onUploadClick }) {
  return (
    <div className="topbar">
      <div className="topbar__title">
        <button
          className="icon-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          style={{ display: 'none' }}
          id="mobile-menu-btn"
        >
          <MenuIcon size={18} />
        </button>
        <h2>{title}</h2>
        <span className="topbar__count">
          {count} {count === 1 ? 'track' : 'tracks'}
        </span>
      </div>
      <div className="topbar__actions">
        <button className="btn btn--primary btn--sm" onClick={onUploadClick}>
          <UploadIcon size={15} />
          Upload audio
        </button>
      </div>
    </div>
  );
}

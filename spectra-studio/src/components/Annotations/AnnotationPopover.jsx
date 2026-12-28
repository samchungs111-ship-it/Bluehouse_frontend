import { useState } from 'react';
import { formatTime } from '../../utils/format.js';
import { TrashIcon } from '../UI/Icons.jsx';

export default function AnnotationPopover({ annotation, leftPercent, onUpdate, onDelete, onClose }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(annotation.text);

  return (
    <div
      className="annotation-popover"
      style={{ left: `${leftPercent}%` }}
      onMouseLeave={onClose}
    >
      <div className="annotation-popover__time">{formatTime(annotation.time)}</div>
      {editing ? (
        <>
          <textarea
            className="mono"
            style={{
              width: '100%',
              minHeight: 60,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              color: 'var(--text)',
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--fs-sm)',
              padding: 6,
            }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
          />
          <div className="annotation-popover__row">
            <button
              className="btn btn--sm btn--primary"
              onClick={() => {
                onUpdate(text);
                setEditing(false);
              }}
            >
              Save
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="annotation-popover__text">{annotation.text}</div>
          <div className="annotation-popover__row">
            <button className="btn btn--sm btn--ghost" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={onDelete} aria-label="Delete note">
              <TrashIcon size={14} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

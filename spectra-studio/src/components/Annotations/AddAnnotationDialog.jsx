import { useState } from 'react';
import Dialog from '../UI/Dialog.jsx';
import { formatTime } from '../../utils/format.js';

export default function AddAnnotationDialog({ time, onSave, onClose }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) onSave(text.trim());
    onClose();
  };

  return (
    <Dialog title={`Note at ${formatTime(time)}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="annotation-text">What's happening here?</label>
          <textarea
            id="annotation-text"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Drop hits here — raise the low end"
          />
        </div>
        <div className="dialog__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            Add note
          </button>
        </div>
      </form>
    </Dialog>
  );
}

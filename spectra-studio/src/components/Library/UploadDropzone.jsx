import { useState } from 'react';
import { UploadIcon } from '../UI/Icons.jsx';

export default function UploadDropzone({ onFiles }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
  };

  return (
    <div
      className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="dropzone__icon">
        <UploadIcon size={20} color="#fff" />
      </div>
      <div className="dropzone__text">
        <strong>Drop audio files here, or click to browse</strong>
        <span>MP3, WAV, M4A, OGG, FLAC — stored locally in your browser</span>
      </div>
      <input
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac"
        multiple
        onChange={(e) => e.target.files?.length && onFiles(e.target.files)}
        aria-label="Upload audio files"
      />
    </div>
  );
}

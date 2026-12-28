import { useState } from "react";

// ============================================================
// SearchBar — city text search plus a "use my location" button.
// ============================================================
export default function SearchBar({ onSearch, onLocate, locating }) {
  const [value, setValue] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  return (
    <form className="search-row" onSubmit={handleSubmit}>
      <input
        className="search-input"
        type="text"
        placeholder="Search a city…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="City name"
      />
      <button type="submit" className="btn btn-primary">
        Search
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={onLocate}
        disabled={locating}
        aria-label="Use my location"
      >
        <span>📍</span>
        <span className="label-text">{locating ? "Locating…" : "My location"}</span>
      </button>
    </form>
  );
}

// ============================================================
// ThemeToggle — sun/moon switch between light and dark mode.
// The parent (App) owns the theme state and persistence.
// ============================================================
export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";
  return (
    <button className="theme-toggle" onClick={onToggle} aria-label="Toggle dark mode">
      <span className="icon-dot">{isDark ? "🌙" : "☀️"}</span>
      <span className="label">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}

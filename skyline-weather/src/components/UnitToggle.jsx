// ============================================================
// UnitToggle — switch between Celsius and Fahrenheit.
// ============================================================
export default function UnitToggle({ unit, onChange }) {
  return (
    <div className="unit-toggle" role="group" aria-label="Temperature unit">
      <button className={unit === "c" ? "active" : ""} onClick={() => onChange("c")}>
        °C
      </button>
      <button className={unit === "f" ? "active" : ""} onClick={() => onChange("f")}>
        °F
      </button>
    </div>
  );
}

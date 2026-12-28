import { describeCode } from "../utils/weatherCodes.js";

// ============================================================
// WeatherIcon — renders the emoji for a given WMO weather code.
// Kept as its own component so icon logic lives in one place.
// ============================================================
export default function WeatherIcon({ code, className }) {
  const { icon } = describeCode(code);
  return <span className={className}>{icon}</span>;
}

import WeatherIcon from "./WeatherIcon.jsx";
import { describeCode, dayLabel, celsiusToFahrenheit, round } from "../utils/weatherCodes.js";

// ============================================================
// ForecastList — 5-day outlook, one row per day with hi/lo.
// ============================================================
export default function ForecastList({ daily, unit }) {
  return (
    <div>
      <div className="forecast-title">5-day forecast</div>
      <div className="forecast-list">
        {daily.time.slice(0, 5).map((date, i) => {
          const { label } = describeCode(daily.weather_code[i]);
          const hi =
            unit === "c" ? daily.temperature_2m_max[i] : celsiusToFahrenheit(daily.temperature_2m_max[i]);
          const lo =
            unit === "c" ? daily.temperature_2m_min[i] : celsiusToFahrenheit(daily.temperature_2m_min[i]);

          return (
            <div className="forecast-row" key={date}>
              <div className="forecast-day">{dayLabel(date, i)}</div>
              <WeatherIcon code={daily.weather_code[i]} className="forecast-icon" />
              <div className="forecast-desc">{label}</div>
              <div className="forecast-range">
                {round(hi)}°<span className="lo">{round(lo)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

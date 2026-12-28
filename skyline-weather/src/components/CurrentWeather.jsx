import WeatherIcon from "./WeatherIcon.jsx";
import { describeCode, celsiusToFahrenheit, kmhToMph, round } from "../utils/weatherCodes.js";

// ============================================================
// CurrentWeather — the hero card: temp, feels-like, condition,
// humidity, wind, for the resolved place.
// ============================================================
export default function CurrentWeather({ data, place, unit }) {
  const { label } = describeCode(data.weather_code);

  const temp = unit === "c" ? data.temperature_2m : celsiusToFahrenheit(data.temperature_2m);
  const feels = unit === "c" ? data.apparent_temperature : celsiusToFahrenheit(data.apparent_temperature);
  const wind = unit === "c" ? data.wind_speed_10m : kmhToMph(data.wind_speed_10m);

  return (
    <div className="current-card">
      <div className="current-top">
        <div>
          <div className="place">{place.name}</div>
          <div className="place-sub">{[place.admin1, place.country].filter(Boolean).join(", ")}</div>
        </div>
        <WeatherIcon code={data.weather_code} className="current-icon" />
      </div>

      <div className="current-temp">
        {round(temp)}°{unit.toUpperCase()}
      </div>
      <div className="current-desc">
        {label} · Feels like {round(feels)}°{unit.toUpperCase()}
      </div>

      <div className="current-stats">
        <div className="stat">
          <div className="stat-label">Humidity</div>
          <div className="stat-value">{data.relative_humidity_2m}%</div>
        </div>
        <div className="stat">
          <div className="stat-label">Wind</div>
          <div className="stat-value">
            {round(wind)} {unit === "c" ? "km/h" : "mph"}
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Condition</div>
          <div className="stat-value">{label.split(" ")[0]}</div>
        </div>
      </div>
    </div>
  );
}

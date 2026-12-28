import { useState, useEffect, useCallback } from "react";
import ThemeToggle from "./components/ThemeToggle.jsx";
import SearchBar from "./components/SearchBar.jsx";
import UnitToggle from "./components/UnitToggle.jsx";
import CurrentWeather from "./components/CurrentWeather.jsx";
import ForecastList from "./components/ForecastList.jsx";

// ============================================================
// App — top-level state and data fetching.
//
// Data flow:
//   1. City search  -> Open-Meteo Geocoding API -> lat/lon + place info
//   2. Coordinates  -> Open-Meteo Forecast API  -> current + 5-day daily
// Both APIs are free and require no API key.
//
// Theme preference is saved to localStorage so it persists
// across reloads (this is a real project, not an artifact
// sandbox, so localStorage is safe to use here).
// ============================================================
const THEME_STORAGE_KEY = "skyline-weather-theme";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) || "light");
  const [unit, setUnit] = useState("c");
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [errorMsg, setErrorMsg] = useState("");
  const [place, setPlace] = useState(null);
  const [current, setCurrent] = useState(null);
  const [daily, setDaily] = useState(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const fetchWeatherForCoords = useCallback(async (lat, lon, placeInfo) => {
    setStatus("loading");
    setErrorMsg("");
    try {
      // Step 2: get current + daily forecast for the resolved coordinates.
      const weatherUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

      const res = await fetch(weatherUrl);
      if (!res.ok) throw new Error("Weather lookup failed");
      const json = await res.json();

      setCurrent(json.current);
      setDaily(json.daily);
      setPlace(placeInfo);
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setErrorMsg("Couldn't load weather for that location. Please try again.");
    }
  }, []);

  const handleSearch = useCallback(
    async (cityName) => {
      setStatus("loading");
      setErrorMsg("");
      try {
        // Step 1: turn the city name into coordinates + display info.
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1`;
        const geoRes = await fetch(geoUrl);
        if (!geoRes.ok) throw new Error("Geocoding failed");
        const geoJson = await geoRes.json();

        if (!geoJson.results || geoJson.results.length === 0) {
          setStatus("error");
          setErrorMsg(`No city found matching "${cityName}". Check the spelling and try again.`);
          return;
        }

        const result = geoJson.results[0];
        const placeInfo = {
          name: result.name,
          admin1: result.admin1,
          country: result.country,
        };
        await fetchWeatherForCoords(result.latitude, result.longitude, placeInfo);
      } catch (err) {
        setStatus("error");
        setErrorMsg("Something went wrong looking up that city. Please try again.");
      }
    },
    [fetchWeatherForCoords]
  );

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      setErrorMsg("Geolocation isn't supported in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        // Reverse-lookup isn't needed for the forecast itself; label generically.
        await fetchWeatherForCoords(latitude, longitude, {
          name: "Your location",
          admin1: null,
          country: null,
        });
      },
      () => {
        setLocating(false);
        setStatus("error");
        setErrorMsg("Location access was denied. Try searching for a city instead.");
      }
    );
  }, [fetchWeatherForCoords]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" />
          <div>
            <div className="brand-name">Skyline</div>
            <div className="brand-tag">weather, plainly</div>
          </div>
        </div>
        <ThemeToggle theme={theme} onToggle={() => setTheme(theme === "dark" ? "light" : "dark")} />
      </header>

      <SearchBar onSearch={handleSearch} onLocate={handleLocate} locating={locating} />
      <UnitToggle unit={unit} onChange={setUnit} />

      {status === "idle" && (
        <div className="state-card">Search a city or use your location to see the forecast.</div>
      )}

      {status === "loading" && (
        <div className="state-card">
          <div className="spinner" />
          Fetching the sky…
        </div>
      )}

      {status === "error" && <div className="state-card error">{errorMsg}</div>}

      {status === "ready" && current && daily && place && (
        <>
          <CurrentWeather data={current} place={place} unit={unit} />
          <ForecastList daily={daily} unit={unit} />
        </>
      )}

      <footer className="credit">Data from Open-Meteo · No API key required</footer>
    </div>
  );
}

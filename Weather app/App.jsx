import { useState } from 'react'
import SearchBar from './components/SearchBar'
import CurrentWeather from './components/CurrentWeather'
import ForecastList from './components/ForecastList'
import ThemeToggle from './components/ThemeToggle'
import { useTheme } from './hooks/useTheme'
import { useWeather } from './hooks/useWeather'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [unit, setUnit] = useState('celsius')
  const { location, weather, loading, error, searchByCity, searchByLocation } = useWeather(unit)

  return (
    <div className="app">
      <div className="app__background" aria-hidden="true" />

      <header className="app__header">
        <div className="app__header-top">
          <h1 className="app__title">SkyWatch</h1>
          <div className="app__controls">
            <div className="unit-toggle" role="group" aria-label="Temperature unit">
              <button
                type="button"
                className={`unit-toggle__btn ${unit === 'celsius' ? 'unit-toggle__btn--active' : ''}`}
                onClick={() => setUnit('celsius')}
                aria-pressed={unit === 'celsius'}
              >
                °C
              </button>
              <button
                type="button"
                className={`unit-toggle__btn ${unit === 'fahrenheit' ? 'unit-toggle__btn--active' : ''}`}
                onClick={() => setUnit('fahrenheit')}
                aria-pressed={unit === 'fahrenheit'}
              >
                °F
              </button>
            </div>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
        <p className="app__subtitle">Search any city or use your location for live forecasts</p>
      </header>

      <main className="app__main">
        <SearchBar onSearch={searchByCity} onUseLocation={searchByLocation} loading={loading} />

        {loading && (
          <div className="loading" role="status" aria-live="polite">
            <div className="loading__spinner" aria-hidden="true" />
            <p>Fetching weather data...</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        {!loading && weather && location && (
          <div className="weather-grid">
            <CurrentWeather location={location} weather={weather} unit={unit} />
            <ForecastList weather={weather} unit={unit} />
          </div>
        )}

        {!loading && !weather && !error && (
          <div className="welcome card">
            <span className="welcome__icon" aria-hidden="true">🌤️</span>
            <h2>Welcome to SkyWatch</h2>
            <p>
              Enter a city above or tap &ldquo;Use my location&rdquo; to see current conditions
              and a 5-day forecast.
            </p>
          </div>
        )}
      </main>

      <footer className="app__footer">
        Weather data by{' '}
        <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">
          Open-Meteo
        </a>
      </footer>
    </div>
  )
}

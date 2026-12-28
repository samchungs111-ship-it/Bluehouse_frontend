import WeatherIcon from './WeatherIcon'
import { getWeatherInfo } from '../utils/weatherCodes'

function formatLocation(location) {
  const parts = [location.name]
  if (location.admin1) parts.push(location.admin1)
  if (location.country) parts.push(location.country)
  return parts.join(', ')
}

export default function CurrentWeather({ location, weather, unit }) {
  const { current, current_units: units } = weather
  const { description } = getWeatherInfo(current.weather_code)
  const tempUnit = unit === 'fahrenheit' ? '°F' : '°C'
  const windUnit = unit === 'fahrenheit' ? 'mph' : 'km/h'

  return (
    <section className="current-weather card" aria-label="Current weather">
      <header className="current-weather__header">
        <div>
          <h2 className="current-weather__city">{formatLocation(location)}</h2>
          <p className="current-weather__description">{description}</p>
        </div>
        <WeatherIcon code={current.weather_code} size="lg" />
      </header>

      <p className="current-weather__temp">
        {Math.round(current.temperature_2m)}
        <span className="current-weather__unit">{tempUnit}</span>
      </p>

      <dl className="current-weather__details">
        <div className="current-weather__detail">
          <dt>Feels like</dt>
          <dd>
            {Math.round(current.apparent_temperature)}
            {tempUnit}
          </dd>
        </div>
        <div className="current-weather__detail">
          <dt>Humidity</dt>
          <dd>{current.relative_humidity_2m}{units.relative_humidity_2m}</dd>
        </div>
        <div className="current-weather__detail">
          <dt>Wind</dt>
          <dd>
            {Math.round(current.wind_speed_10m)} {windUnit}
          </dd>
        </div>
      </dl>
    </section>
  )
}

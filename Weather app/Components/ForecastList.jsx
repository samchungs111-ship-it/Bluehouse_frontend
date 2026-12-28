import WeatherIcon from './WeatherIcon'
import { getWeatherInfo } from '../utils/weatherCodes'

function formatDay(dateString, index) {
  if (index === 0) return 'Today'

  const date = new Date(`${dateString}T12:00:00`)
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function ForecastList({ weather, unit }) {
  const { daily } = weather
  const tempUnit = unit === 'fahrenheit' ? '°F' : '°C'

  return (
    <section className="forecast card" aria-label="5-day forecast">
      <h2 className="forecast__title">5-Day Forecast</h2>

      <ul className="forecast__list">
        {daily.time.map((date, index) => {
          const code = daily.weather_code[index]
          const { description } = getWeatherInfo(code)
          const high = Math.round(daily.temperature_2m_max[index])
          const low = Math.round(daily.temperature_2m_min[index])

          return (
            <li key={date} className="forecast__item">
              <span className="forecast__day">{formatDay(date, index)}</span>
              <WeatherIcon code={code} size="sm" label={description} />
              <span className="forecast__condition">{description}</span>
              <span className="forecast__temps">
                <span className="forecast__high">{high}{tempUnit}</span>
                <span className="forecast__separator">/</span>
                <span className="forecast__low">{low}{tempUnit}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

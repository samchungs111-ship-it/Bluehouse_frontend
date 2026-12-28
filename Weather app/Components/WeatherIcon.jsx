import { getWeatherInfo } from '../utils/weatherCodes'

export default function WeatherIcon({ code, size = 'md', label }) {
  const { emoji, description } = getWeatherInfo(code)
  const sizeClass = size === 'lg' ? 'weather-icon--lg' : size === 'sm' ? 'weather-icon--sm' : 'weather-icon--md'

  return (
    <span
      className={`weather-icon ${sizeClass}`}
      role="img"
      aria-label={label || description}
      title={description}
    >
      {emoji}
    </span>
  )
}

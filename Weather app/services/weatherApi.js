/**
 * Open-Meteo API integration (no API key required).
 *
 * Flow:
 * 1. Geocode city name → latitude/longitude via Geocoding API
 * 2. Fetch forecast for those coordinates via Forecast API
 * 3. Reverse-geocode coordinates when using browser geolocation
 */

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const REVERSE_GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/reverse'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

function buildForecastUrl(latitude, longitude, unit) {
  const isFahrenheit = unit === 'fahrenheit'
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '5',
    temperature_unit: isFahrenheit ? 'fahrenheit' : 'celsius',
    wind_speed_unit: isFahrenheit ? 'mph' : 'kmh',
  })

  return `${FORECAST_URL}?${params.toString()}`
}

async function parseJsonResponse(response) {
  if (!response.ok) {
    throw new Error(`Weather service unavailable (${response.status})`)
  }

  const data = await response.json()
  if (data.error) {
    throw new Error(data.reason || 'Unable to fetch weather data')
  }

  return data
}

/**
 * Step 1: Convert a city name to coordinates using Open-Meteo Geocoding API.
 */
export async function geocodeCity(cityName) {
  const params = new URLSearchParams({
    name: cityName.trim(),
    count: '1',
    language: 'en',
    format: 'json',
  })

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`)

  if (!response.ok) {
    throw new Error(`Geocoding service unavailable (${response.status})`)
  }

  const data = await response.json()

  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName.trim()}" not found. Try another spelling.`)
  }

  const place = data.results[0]
  return {
    latitude: place.latitude,
    longitude: place.longitude,
    name: place.name,
    country: place.country,
    admin1: place.admin1,
  }
}

/**
 * Reverse geocode coordinates to a readable place name (for "Use my location").
 */
export async function reverseGeocode(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    count: '1',
    language: 'en',
    format: 'json',
  })

  const response = await fetch(`${REVERSE_GEOCODING_URL}?${params.toString()}`)

  if (!response.ok) {
    return { name: 'Your location', country: '', admin1: '' }
  }

  const data = await response.json()
  const place = data.results?.[0]

  if (!place) {
    return { name: 'Your location', country: '', admin1: '' }
  }

  return {
    name: place.name,
    country: place.country,
    admin1: place.admin1,
  }
}

/**
 * Step 2: Fetch current conditions and 5-day daily forecast.
 */
export async function fetchWeather(latitude, longitude, unit = 'celsius') {
  const url = buildForecastUrl(latitude, longitude, unit)
  const response = await fetch(url)
  return parseJsonResponse(response)
}

/**
 * Combined helper: geocode city then fetch weather in one call.
 */
export async function fetchWeatherByCity(cityName, unit = 'celsius') {
  const location = await geocodeCity(cityName)
  const weather = await fetchWeather(location.latitude, location.longitude, unit)

  return { location, weather }
}

/**
 * Fetch weather for browser geolocation coordinates.
 */
export async function fetchWeatherByCoords(latitude, longitude, unit = 'celsius') {
  const [weather, place] = await Promise.all([
    fetchWeather(latitude, longitude, unit),
    reverseGeocode(latitude, longitude),
  ])

  return {
    location: {
      latitude,
      longitude,
      name: place.name,
      country: place.country,
      admin1: place.admin1,
    },
    weather,
  }
}

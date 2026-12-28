import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchWeatherByCity, fetchWeatherByCoords } from '../services/weatherApi'

export function useWeather(unit) {
  const [location, setLocation] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const lastQueryRef = useRef(null)

  const handleFetchResult = useCallback((result, query) => {
    setLocation(result.location)
    setWeather(result.weather)
    lastQueryRef.current = query
  }, [])

  const handleFetchError = useCallback((err) => {
    if (err.name === 'TypeError') {
      setError('Network error. Check your connection and try again.')
    } else {
      setError(err.message || 'Something went wrong. Please try again.')
    }
  }, [])

  const searchByCity = useCallback(
    async (cityName) => {
      const trimmed = cityName.trim()
      if (!trimmed) {
        setError('Please enter a city name.')
        return
      }

      setLoading(true)
      setError(null)

      try {
        const result = await fetchWeatherByCity(trimmed, unit)
        handleFetchResult(result, { type: 'city', value: trimmed })
      } catch (err) {
        handleFetchError(err)
        setWeather(null)
        setLocation(null)
        lastQueryRef.current = null
      } finally {
        setLoading(false)
      }
    },
    [unit, handleFetchResult, handleFetchError],
  )

  const searchByLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          const result = await fetchWeatherByCoords(latitude, longitude, unit)
          handleFetchResult(result, { type: 'coords', latitude, longitude })
        } catch (err) {
          handleFetchError(err)
          setWeather(null)
          setLocation(null)
          lastQueryRef.current = null
        } finally {
          setLoading(false)
        }
      },
      (geoError) => {
        setLoading(false)
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError('Location access denied. Enable location permissions or search by city.')
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setError('Unable to determine your location. Try searching by city instead.')
        } else {
          setError('Location request timed out. Please try again.')
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }, [unit, handleFetchResult, handleFetchError])

  // Re-fetch with new temperature unit when toggling °C / °F
  useEffect(() => {
    const query = lastQueryRef.current
    if (!query || !weather) return

    let cancelled = false

    async function refetchForUnit() {
      try {
        let result
        if (query.type === 'city') {
          result = await fetchWeatherByCity(query.value, unit)
        } else {
          result = await fetchWeatherByCoords(query.latitude, query.longitude, unit)
        }
        if (!cancelled) {
          setLocation(result.location)
          setWeather(result.weather)
        }
      } catch {
        // Keep existing data if unit refresh fails
      }
    }

    refetchForUnit()
    return () => {
      cancelled = true
    }
  }, [unit]) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    location,
    weather,
    loading,
    error,
    searchByCity,
    searchByLocation,
  }
}

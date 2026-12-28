# Skyline — Weather App

A responsive React weather app using the free [Open-Meteo](https://open-meteo.com/) API (no API key required).

## Features

- Search weather by city name, or use your current location
- Current conditions: temperature, feels-like, humidity, wind, condition
- 5-day forecast with daily high/low
- °C / °F toggle
- Light/dark mode (sky blue + white palette, preference saved to `localStorage`)
- Loading and error states

## Project structure

```
skyline-weather/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              # React entry point
    ├── App.jsx               # Top-level state + data fetching
    ├── styles.css            # All styling, theme tokens as CSS variables
    ├── components/
    │   ├── SearchBar.jsx
    │   ├── ThemeToggle.jsx
    │   ├── UnitToggle.jsx
    │   ├── CurrentWeather.jsx
    │   ├── ForecastList.jsx
    │   └── WeatherIcon.jsx
    └── utils/
        └── weatherCodes.js   # WMO weather code -> label/icon mapping
```

## Setup

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## API reference

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1`
- Forecast: `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`

Both endpoints are free and require no signup or API key.

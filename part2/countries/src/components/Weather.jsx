import { useEffect, useState } from 'react'

import weatherService from '../services/weather'

const Weather = ({ city, latlng }) => {
  const [weather, setWeather] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    weatherService
      .getCurrent(latlng)
      .then(setWeather)
      .catch(() => setFailed(true))
  }, [latlng])

  return (
    <div>
      <h2>Weather in {city}</h2>
      {failed && <p>Weather is not available. Is VITE_WEATHER_API_KEY set to a valid key?</p>}
      {weather && (
        <>
          <p>Temperature {weather.main.temp} Celsius</p>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <p>Wind {weather.wind.speed} m/s</p>
        </>
      )}
    </div>
  )
}

export default Weather

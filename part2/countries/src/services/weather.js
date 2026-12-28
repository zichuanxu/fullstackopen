import axios from 'axios'

const baseUrl = 'https://api.openweathermap.org/data/2.5/weather'
const appid = import.meta.env.VITE_WEATHER_API_KEY

const getCurrent = ([lat, lon]) =>
  axios
    .get(baseUrl, { params: { lat, lon, units: 'metric', appid } })
    .then((response) => response.data)

export default { getCurrent }

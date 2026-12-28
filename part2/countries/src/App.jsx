import { useEffect, useState } from 'react'

import Country from './components/Country'
import countryService from './services/countries'

const Countries = ({ countries, onShow }) => {
  if (countries.length === 0) {
    return <div>No matches</div>
  }

  if (countries.length > 10) {
    return <div>Too many matches, specify another filter</div>
  }

  return countries.map((country) => (
    <div key={country.cca3}>
      {country.name.common} <button onClick={() => onShow(country)}>Show</button>
    </div>
  ))
}

const App = () => {
  const [countries, setCountries] = useState(null)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    countryService
      .getAll()
      .then(setCountries)
      .catch(() => setFailed(true))
  }, [])

  if (failed) {
    return <div>Could not load the countries, try again later</div>
  }

  if (!countries) {
    return <div>Loading countries...</div>
  }

  const handleSearch = (event) => {
    setSearch(event.target.value)
    setSelected(null)
  }

  const matches = countries.filter((country) =>
    country.name.common.toLowerCase().includes(search.toLowerCase())
  )
  const shown = selected ?? (matches.length === 1 ? matches[0] : null)

  return (
    <div>
      <label>
        find countries <input value={search} onChange={handleSearch} />
      </label>
      {shown ? (
        // the key gives each country its own weather state
        <Country key={shown.cca3} country={shown} />
      ) : (
        search && <Countries countries={matches} onShow={setSelected} />
      )}
    </div>
  )
}

export default App

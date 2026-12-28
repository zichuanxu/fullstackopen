import Weather from './Weather'

// a few places, such as Antarctica, have no capital or no languages
const Country = ({ country }) => {
  const { name, capital = [], area, languages = {}, flags, capitalInfo } = country

  return (
    <div>
      <h1>{name.common}</h1>
      <div>Capital {capital.join(', ') || 'none'}</div>
      <div>Area {area}</div>
      <h2>Languages</h2>
      <ul>
        {Object.entries(languages).map(([code, language]) => (
          <li key={code}>{language}</li>
        ))}
      </ul>
      <img src={flags.png} alt={flags.alt || `Flag of ${name.common}`} width="200" />
      {capital.length > 0 && capitalInfo?.latlng && (
        <Weather city={capital[0]} latlng={capitalInfo.latlng} />
      )}
    </div>
  )
}

export default Country

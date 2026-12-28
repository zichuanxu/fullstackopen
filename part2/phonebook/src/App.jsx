import { useEffect, useState } from 'react'

import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  const notify = (message, type = 'success') => setNotification({ message, type })

  // the backend explains validation errors in the error field of the response
  const notifyError = (error) => notify(error.response?.data?.error ?? error.message, 'error')

  useEffect(() => {
    personService.getAll().then(setPersons).catch(notifyError)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setNotification(null), 5000)
    return () => clearTimeout(timer)
  }, [notification])

  const clearForm = () => {
    setNewName('')
    setNewNumber('')
  }

  const handleMissing = (person) => {
    notify(`Information of ${person.name} has already been removed from server`, 'error')
    setPersons((current) => current.filter((p) => p.id !== person.id))
  }

  const updateNumber = (person) => {
    personService
      .update(person.id, { ...person, number: newNumber })
      .then((updated) => {
        setPersons((current) => current.map((p) => (p.id === updated.id ? updated : p)))
        notify(`Changed the number of ${updated.name}`)
        clearForm()
      })
      .catch((error) =>
        error.response?.status === 404 ? handleMissing(person) : notifyError(error)
      )
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existing = persons.find((person) => person.name === newName)
    if (existing) {
      if (
        window.confirm(
          `${newName} is already added to phonebook, replace the old number with a new one?`
        )
      ) {
        updateNumber(existing)
      }
      return
    }

    personService
      .create({ name: newName, number: newNumber })
      .then((created) => {
        setPersons((current) => current.concat(created))
        notify(`Added ${created.name}`)
        clearForm()
      })
      .catch(notifyError)
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name} ?`)) {
      return
    }

    personService
      .remove(person.id)
      .then(() => {
        setPersons((current) => current.filter((p) => p.id !== person.id))
        notify(`Deleted ${person.name}`)
      })
      .catch((error) =>
        error.response?.status === 404 ? handleMissing(person) : notifyError(error)
      )
  }

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification notification={notification} />
      <Filter value={filter} onChange={(event) => setFilter(event.target.value)} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        name={newName}
        onNameChange={(event) => setNewName(event.target.value)}
        number={newNumber}
        onNumberChange={(event) => setNewNumber(event.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App

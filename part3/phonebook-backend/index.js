require('dotenv').config({ quiet: true })
const express = require('express')
const mongoose = require('mongoose')
const morgan = require('morgan')
const Person = require('./models/person')

mongoose
  .connect(process.env.MONGODB_URI, { family: 4 })
  .then(() => console.log('connected to MongoDB'))
  .catch((error) => console.log('error connecting to MongoDB:', error.message))

const app = express()

app.use(express.static('dist'))

const tiny = morgan.compile(morgan.tiny)
app.use(
  morgan((tokens, request, response) => {
    const line = tiny(tokens, request, response)
    return request.method === 'POST' ? `${line} ${JSON.stringify(request.body)}` : line
  })
)

app.use(express.json())

// Express 5 passes errors from async handlers on to the error handler

app.get('/info', async (request, response) => {
  const count = await Person.countDocuments({})
  response.send(`<p>Phonebook has info for ${count} people</p><p>${new Date()}</p>`)
})

app.get('/api/persons', async (request, response) => {
  response.json(await Person.find({}))
})

app.get('/api/persons/:id', async (request, response) => {
  const person = await Person.findById(request.params.id)
  if (!person) {
    return response.status(404).end()
  }
  response.json(person)
})

app.post('/api/persons', async (request, response) => {
  const { name, number } = request.body ?? {}
  const person = await new Person({ name, number }).save()
  response.status(201).json(person)
})

app.put('/api/persons/:id', async (request, response) => {
  const person = await Person.findById(request.params.id)
  if (!person) {
    return response.status(404).end()
  }
  // save() runs the validators, which findByIdAndUpdate would skip by default
  person.number = request.body?.number
  response.json(await person.save())
})

app.delete('/api/persons/:id', async (request, response) => {
  await Person.findByIdAndDelete(request.params.id)
  response.status(204).end()
})

app.use((request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
})

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'malformed JSON' })
  }
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }
  if (error.code === 11000) {
    return response.status(400).json({ error: 'name must be unique' })
  }

  next(error)
}

// this has to be the last loaded middleware
app.use(errorHandler)

const PORT = process.env.PORT || 3001
app.listen(PORT, (error) => {
  if (error) throw error // for example when the port is already in use
  console.log(`Server running on port ${PORT}`)
})

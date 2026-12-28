const bcrypt = require('bcrypt')
const usersRouter = require('express').Router()
const User = require('../models/user')

usersRouter.get('/', async (request, response) => {
  response.json(await User.find({}).populate('blogs', { title: 1, author: 1, url: 1, likes: 1 }))
})

usersRouter.post('/', async (request, response) => {
  const { username, name, password } = request.body ?? {}

  // checked here because Mongoose only ever sees the hash
  if (typeof password !== 'string' || password.length < 3) {
    return response.status(400).json({ error: 'password must be at least 3 characters long' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await new User({ username, name, passwordHash }).save()

  response.status(201).json(user)
})

module.exports = usersRouter

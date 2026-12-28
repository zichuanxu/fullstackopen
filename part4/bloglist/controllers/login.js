const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const loginRouter = require('express').Router()
const User = require('../models/user')
const config = require('../utils/config')

loginRouter.post('/', async (request, response) => {
  // String() keeps query objects such as { "$ne": null } out of the database query
  const username = String(request.body?.username)
  const password = String(request.body?.password)

  const user = await User.findOne({ username })
  const passwordCorrect = user !== null && (await bcrypt.compare(password, user.passwordHash))

  if (!passwordCorrect) {
    return response.status(401).json({ error: 'wrong username or password' })
  }

  const token = jwt.sign({ username: user.username, id: user.id }, config.SECRET, {
    expiresIn: '1h',
  })

  response.json({ token, username: user.username, name: user.name })
})

module.exports = loginRouter

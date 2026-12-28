const jwt = require('jsonwebtoken')
const User = require('../models/user')
const config = require('./config')
const logger = require('./logger')

const requestLogger = (request, response, next) => {
  logger.info(request.method, request.path)
  next()
}

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')
  request.token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null
  next()
}

const userExtractor = async (request, response, next) => {
  if (!request.token) {
    return response.status(401).json({ error: 'token missing' })
  }

  // throws when the token is invalid, which errorHandler turns into a 401
  const { id } = jwt.verify(request.token, config.SECRET)

  request.user = await User.findById(id)
  if (!request.user) {
    return response.status(401).json({ error: 'token invalid' })
  }

  next()
}

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  logger.error(error.message)

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'malformed JSON' })
  }
  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' })
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }
  if (error.code === 11000) {
    return response.status(400).json({ error: 'expected `username` to be unique' })
  }
  if (error.name === 'TokenExpiredError') {
    return response.status(401).json({ error: 'token expired, log in again' })
  }
  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: 'token invalid' })
  }

  next(error)
}

module.exports = { requestLogger, tokenExtractor, userExtractor, unknownEndpoint, errorHandler }

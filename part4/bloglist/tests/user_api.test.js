const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

const root = { username: 'root', name: 'Superuser', password: 'sekret' }

beforeEach(async () => {
  // makes sure the unique index exists before the first test
  await User.init()
  await User.deleteMany({})
  await api.post('/api/users').send(root).expect(201)
})

after(async () => {
  await mongoose.connection.close()
})

describe('creating a user', () => {
  test('succeeds with a fresh username and does not reveal the password', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'mluukkai', name: 'Matti Luukkainen', password: 'salainen' })
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.username, 'mluukkai')
    assert.strictEqual(response.body.password, undefined)
    assert.strictEqual(response.body.passwordHash, undefined)

    const usernames = (await helper.usersInDb()).map((user) => user.username)
    assert.deepStrictEqual(usernames, ['root', 'mluukkai'])

    const saved = await User.findOne({ username: 'mluukkai' })
    assert.notStrictEqual(saved.passwordHash, 'salainen')
  })

  const invalidUsers = [
    ['the username is taken', { ...root, name: 'Copy' }, /unique/],
    ['the username is missing', { password: 'salainen' }, /username.*required/],
    ['the username is too short', { username: 'ml', password: 'salainen' }, /username.*shorter/],
    ['the password is missing', { username: 'mluukkai' }, /password.*3 characters/],
    ['the password is too short', { username: 'mluukkai', password: 'sa' }, /password.*3 char/],
  ]

  for (const [reason, user, message] of invalidUsers) {
    test(`fails with 400 and a message if ${reason}`, async () => {
      const response = await api.post('/api/users').send(user).expect(400)

      assert.match(response.body.error, message)
      assert.strictEqual((await helper.usersInDb()).length, 1)
    })
  }
})

describe('logging in', () => {
  test('succeeds with the right password', async () => {
    const response = await api.post('/api/login').send(root).expect(200)

    assert.ok(response.body.token)
    assert.strictEqual(response.body.name, 'Superuser')
  })

  test('fails with 401 with a wrong password', async () => {
    await api.post('/api/login').send({ ...root, password: 'wrong' }).expect(401)
  })

  test('fails with 401 with missing credentials', async () => {
    await api.post('/api/login').expect(401)
  })
})

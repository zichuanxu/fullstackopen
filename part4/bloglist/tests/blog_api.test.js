const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

const newBlog = {
  title: 'Things I Don’t Know as of 2018',
  author: 'Dan Abramov',
  url: 'https://overreacted.io/things-i-dont-know-as-of-2018/',
  likes: 3,
}

const createUserAndLogin = async (username) => {
  const credentials = { username, password: 'sekret' }
  await api.post('/api/users').send(credentials).expect(201)
  const response = await api.post('/api/login').send(credentials).expect(200)
  return { Authorization: `Bearer ${response.body.token}` }
}

let auth

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  auth = await createUserAndLogin('root')
  const root = await User.findOne({ username: 'root' })
  await Blog.insertMany(helper.initialBlogs.map((blog) => ({ ...blog, user: root._id })))
})

after(async () => {
  await mongoose.connection.close()
})

describe('listing blogs', () => {
  test('returns all blogs as json, without a token', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('names the unique identifier id', async () => {
    const response = await api.get('/api/blogs')

    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })

  test('shows the creator of each blog', async () => {
    const response = await api.get('/api/blogs')

    response.body.forEach((blog) => assert.strictEqual(blog.user.username, 'root'))
  })
})

describe('adding a blog', () => {
  test('succeeds with a valid token, and the token owner becomes the creator', async () => {
    const response = await api
      .post('/api/blogs')
      .set(auth)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.user.username, 'root')

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const { title, author, url, likes } = blogsAtEnd.find(({ id }) => id === response.body.id)
    assert.deepStrictEqual({ title, author, url, likes }, newBlog)

    const users = await api.get('/api/users').expect(200)
    assert.deepStrictEqual(
      users.body[0].blogs.map((blog) => blog.title),
      [newBlog.title]
    )
  })

  test('defaults likes to 0', async () => {
    const response = await api
      .post('/api/blogs')
      .set(auth)
      .send({ ...newBlog, likes: undefined })
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  for (const field of ['title', 'url']) {
    test(`fails with 400 if ${field} is missing`, async () => {
      await api
        .post('/api/blogs')
        .set(auth)
        .send({ ...newBlog, [field]: undefined })
        .expect(400)

      assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
    })
  }

  test('fails with 401 if there is no token', async () => {
    await api.post('/api/blogs').send(newBlog).expect(401)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })

  test('fails with 401 if the token is invalid', async () => {
    await api
      .post('/api/blogs')
      .set({ Authorization: 'Bearer nonsense' })
      .send(newBlog)
      .expect(401)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })
})

describe('deleting a blog', () => {
  test('succeeds with 204 for its creator', async () => {
    const [blogToDelete] = await helper.blogsInDb()

    await api.delete(`/api/blogs/${blogToDelete.id}`).set(auth).expect(204)

    const ids = (await helper.blogsInDb()).map((blog) => blog.id)
    assert.strictEqual(ids.length, helper.initialBlogs.length - 1)
    assert.ok(!ids.includes(blogToDelete.id))
  })

  test('fails with 403 for another user', async () => {
    const [blogToDelete] = await helper.blogsInDb()
    const otherAuth = await createUserAndLogin('other')

    await api.delete(`/api/blogs/${blogToDelete.id}`).set(otherAuth).expect(403)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })

  test('fails with 401 without a token', async () => {
    const [blogToDelete] = await helper.blogsInDb()

    await api.delete(`/api/blogs/${blogToDelete.id}`).expect(401)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })

  test('fails with 400 if the id is malformatted', async () => {
    await api.delete('/api/blogs/nonsense').set(auth).expect(400)
  })
})

describe('updating a blog', () => {
  test('changes the likes and keeps the creator, also when another user does it', async () => {
    const [blogToUpdate] = await helper.blogsInDb()
    const otherAuth = await createUserAndLogin('other')

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .set(otherAuth)
      .send({ ...blogToUpdate, likes: blogToUpdate.likes + 1 })
      .expect(200)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)
    assert.strictEqual(response.body.user.username, 'root')

    const [updatedBlog] = await helper.blogsInDb()
    assert.deepStrictEqual(updatedBlog, { ...blogToUpdate, likes: blogToUpdate.likes + 1 })
  })

  test('fails with 401 without a token', async () => {
    const [blogToUpdate] = await helper.blogsInDb()

    await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ ...blogToUpdate, likes: 100 })
      .expect(401)
  })

  test('fails with 404 if the blog does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId()

    await api.put(`/api/blogs/${missingId}`).set(auth).send(newBlog).expect(404)
  })
})

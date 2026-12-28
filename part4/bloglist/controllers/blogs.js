const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const { userExtractor } = require('../utils/middleware')

const creatorFields = { username: 1, name: 1 }

blogsRouter.get('/', async (request, response) => {
  response.json(await Blog.find({}).populate('user', creatorFields))
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body ?? {}
  const user = request.user

  const blog = await new Blog({ title, author, url, likes, user: user._id }).save()
  await User.updateOne({ _id: user._id }, { $push: { blogs: blog._id } })

  response.status(201).json(await blog.populate('user', creatorFields))
})

blogsRouter.put('/:id', userExtractor, async (request, response) => {
  const { title, author, url, likes = 0 } = request.body ?? {}

  const blog = await Blog.findById(request.params.id)
  if (!blog) {
    return response.status(404).end()
  }

  // the creator is left out on purpose: an update must not change who added the blog
  blog.set({ title, author, url, likes })
  await blog.save()

  response.json(await blog.populate('user', creatorFields))
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user

  const blog = await Blog.findById(request.params.id)
  if (!blog) {
    return response.status(204).end()
  }
  if (blog.user?.toString() !== user.id) {
    return response.status(403).json({ error: 'only the creator can delete a blog' })
  }

  await blog.deleteOne()
  await User.updateOne({ _id: user._id }, { $pull: { blogs: blog._id } })

  response.status(204).end()
})

module.exports = blogsRouter

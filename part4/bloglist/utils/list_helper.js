const dummy = () => 1

const totalLikes = (blogs) => blogs.reduce((sum, blog) => sum + blog.likes, 0)

const maxBy = (items, key) =>
  items.reduce((max, item) => (max === null || item[key] > max[key] ? item : max), null)

const favoriteBlog = (blogs) => maxBy(blogs, 'likes')

const byAuthor = (blogs) => Object.entries(Object.groupBy(blogs, (blog) => blog.author))

const mostBlogs = (blogs) =>
  maxBy(
    byAuthor(blogs).map(([author, posts]) => ({ author, blogs: posts.length })),
    'blogs'
  )

const mostLikes = (blogs) =>
  maxBy(
    byAuthor(blogs).map(([author, posts]) => ({ author, likes: totalLikes(posts) })),
    'likes'
  )

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }

import { Container, CssBaseline } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useMatch, useNavigate } from 'react-router-dom'

import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import NavBar from './components/NavBar'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const USER_KEY = 'loggedBlogappUser'

const App = () => {
  const [blogs, setBlogs] = useState(null)
  const [user, setUser] = useState(() => JSON.parse(window.localStorage.getItem(USER_KEY)))
  const [notification, setNotification] = useState(null)

  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

  const notify = (message, severity = 'success') => setNotification({ message, severity })

  const forgetUser = () => {
    window.localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  // Runs one backend operation at a time, so a double click cannot send it twice
  const busy = useRef(false)
  const run = async (operation) => {
    if (busy.current) {
      return
    }
    busy.current = true

    try {
      await operation()
    } catch (error) {
      notify(error.response?.data?.error ?? error.message, 'error')
      // the token has expired or is invalid
      if (error.response?.status === 401) {
        forgetUser()
      }
    } finally {
      busy.current = false
    }
  }

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setBlogs(await blogService.getAll())
      } catch {
        setBlogs([])
        setNotification({ message: 'could not load the blogs', severity: 'error' })
      }
    }
    fetchBlogs()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setNotification(null), 5000)
    return () => clearTimeout(timer)
  }, [notification])

  const login = (credentials) =>
    run(async () => {
      const loggedInUser = await loginService.login(credentials)
      window.localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser))
      setUser(loggedInUser)
      notify(`welcome ${loggedInUser.name || loggedInUser.username}`)
      navigate('/')
    })

  const logout = () => {
    forgetUser()
    navigate('/')
  }

  const createBlog = (newBlog) =>
    run(async () => {
      const created = await blogService.create(newBlog, user.token)
      setBlogs((current) => current.concat(created))
      notify(`a new blog ${created.title} by ${created.author} added`)
      navigate('/')
    })

  const likeBlog = (blog) =>
    run(async () => {
      const liked = { ...blog, user: blog.user?.id, likes: blog.likes + 1 }
      const updated = await blogService.update(blog.id, liked, user.token)
      setBlogs((current) => current.map((b) => (b.id === updated.id ? updated : b)))
    })

  const removeBlog = (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
      return
    }

    run(async () => {
      await blogService.remove(blog.id, user.token)
      setBlogs((current) => current.filter((b) => b.id !== blog.id))
      notify(`removed ${blog.title} by ${blog.author}`)
      navigate('/')
    })
  }

  return (
    <Container>
      <CssBaseline />
      <NavBar user={user} onLogout={logout} />
      <Notification notification={notification} />
      {blogs && (
        <Routes>
          <Route path="/" element={<BlogList blogs={blogs} />} />
          <Route
            path="/blogs/:id"
            element={
              <Blog
                blog={blogs.find((blog) => blog.id === match?.params.id)}
                user={user}
                onLike={likeBlog}
                onRemove={removeBlog}
              />
            }
          />
          <Route
            path="/create"
            element={user ? <BlogForm createBlog={createBlog} /> : <Navigate to="/" replace />}
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginForm onLogin={login} />}
          />
        </Routes>
      )}
    </Container>
  )
}

export default App

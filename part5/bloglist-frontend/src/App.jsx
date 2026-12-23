import { useState, useEffect } from 'react'
import {
  Routes,
  Route,
  Link,
  Navigate,
  useMatch,
  useNavigate,
} from 'react-router-dom'
import Blog from './components/Blog'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null
  })
  const [notification, setNotification] = useState(null)

  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find((b) => b.id === match.params.id) : null

  useEffect(() => {
    const fetchBlogs = async () => {
      const initialBlogs = await blogService.getAll()
      setBlogs(initialBlogs)
    }
    fetchBlogs()
  }, [])

  useEffect(() => {
    blogService.setToken(user ? user.token : null)
  }, [user])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      const loggedUser = await loginService.login({ username, password })
      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedUser)
      )
      setUser(loggedUser)
      setUsername('')
      setPassword('')
      navigate('/')
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
    navigate('/')
  }

  const createBlog = async (blogObject) => {
    try {
      const createdBlog = await blogService.create(blogObject)
      setBlogs(blogs.concat(createdBlog))
      notify(`a new blog ${createdBlog.title} by ${createdBlog.author} added`)
      navigate('/')
      return true
    } catch (error) {
      notify(error.response?.data?.error ?? 'could not add the blog', 'error')
      return false
    }
  }

  const handleLike = async (blogToLike) => {
    try {
      const updatedBlog = await blogService.update(blogToLike.id, {
        user: blogToLike.user?.id,
        likes: blogToLike.likes + 1,
        author: blogToLike.author,
        title: blogToLike.title,
        url: blogToLike.url,
      })
      setBlogs(blogs.map((b) => (b.id === blogToLike.id ? updatedBlog : b)))
    } catch (error) {
      notify(error.response?.data?.error ?? 'could not like the blog', 'error')
    }
  }

  const handleRemove = async (blogToRemove) => {
    if (
      !window.confirm(
        `Remove blog ${blogToRemove.title} by ${blogToRemove.author}?`
      )
    ) {
      return
    }

    try {
      await blogService.remove(blogToRemove.id)
      setBlogs(blogs.filter((b) => b.id !== blogToRemove.id))
      notify(`blog ${blogToRemove.title} removed`)
      navigate('/')
    } catch (error) {
      notify(error.response?.data?.error ?? 'could not remove the blog', 'error')
    }
  }

  const padding = { padding: 5 }

  const loginView = (
    <div>
      <h2>Log in to application</h2>
      <LoginForm
        handleSubmit={handleLogin}
        username={username}
        password={password}
        handleUsernameChange={({ target }) => setUsername(target.value)}
        handlePasswordChange={({ target }) => setPassword(target.value)}
      />
    </div>
  )

  const createView = (
    <div>
      <h2>create new</h2>
      <BlogForm createBlog={createBlog} />
    </div>
  )

  return (
    <div>
      <div>
        <Link style={padding} to="/">
          blogs
        </Link>
        {user && (
          <Link style={padding} to="/create">
            new blog
          </Link>
        )}
        {!user && (
          <Link style={padding} to="/login">
            login
          </Link>
        )}
        {user && (
          <span style={padding}>
            {user.name} logged in <button onClick={handleLogout}>logout</button>
          </span>
        )}
      </div>

      <h1>blog app</h1>
      <Notification notification={notification} />

      <Routes>
        <Route path="/" element={<BlogList blogs={blogs} />} />
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blog={blog}
              user={user}
              handleLike={handleLike}
              handleRemove={handleRemove}
            />
          }
        />
        <Route
          path="/create"
          element={user ? createView : <Navigate replace to="/login" />}
        />
        <Route
          path="/login"
          element={user ? <Navigate replace to="/" /> : loginView}
        />
      </Routes>
    </div>
  )
}

export default App
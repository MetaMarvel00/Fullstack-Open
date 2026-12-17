const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

let token

beforeEach(async () => {
  await Blog.deleteMany({})
  await Blog.insertMany(helper.initialBlogs)
  await User.deleteMany({})

  const login = await helper.createUserAndLogin(api, 'root')
  token = login.token
})

describe('when there are initially some blogs saved', () => {
  test('blogs are returned as json without a token', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('the unique identifier property is named id', async () => {
    const response = await api.get('/api/blogs')
    const blog = response.body[0]
    assert.ok(blog.id)
    assert.strictEqual(blog._id, undefined)
  })
})

describe('addition of a new blog', () => {
  test('succeeds with valid data and a token', async () => {
    const newBlog = {
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      url: 'http://example.com/ewd808',
      likes: 12,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map((blog) => blog.title)
    assert(titles.includes('Canonical string reduction'))
  })

  test('defaults likes to 0 when the property is missing', async () => {
    const newBlog = {
      title: 'No likes yet',
      author: 'Me',
      url: 'http://example.com/nolikes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('fails with status 400 if title is missing', async () => {
    const newBlog = { author: 'Me', url: 'http://example.com/a', likes: 1 }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with status 400 if url is missing', async () => {
    const newBlog = { title: 'No url', author: 'Me', likes: 1 }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with status 401 if the token is missing', async () => {
    const newBlog = {
      title: 'No token',
      author: 'Me',
      url: 'http://example.com/notoken',
    }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('fails with status 401 if the token is invalid', async () => {
    const newBlog = {
      title: 'Bad token',
      author: 'Me',
      url: 'http://example.com/badtoken',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', 'Bearer not.a.token')
      .send(newBlog)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('the creator is the user identified by the token', async () => {
    const other = await helper.createUserAndLogin(api, 'other')

    const newBlog = {
      title: 'By other',
      author: 'Other',
      url: 'http://example.com/other',
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${other.token}`)
      .send(newBlog)
      .expect(201)

    const blogsResponse = await api.get('/api/blogs')
    const created = blogsResponse.body.find((b) => b.title === 'By other')
    assert.strictEqual(created.user.username, 'other')

    const usersResponse = await api.get('/api/users')
    const otherUser = usersResponse.body.find((u) => u.username === 'other')
    const rootUser = usersResponse.body.find((u) => u.username === 'root')
    assert.strictEqual(otherUser.blogs.length, 1)
    assert.strictEqual(rootUser.blogs.length, 0)
  })
})

after(async () => {
  await mongoose.connection.close()
})
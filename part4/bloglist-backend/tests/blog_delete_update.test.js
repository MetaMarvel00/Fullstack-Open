const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

let owner

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  owner = await helper.createUserAndLogin(api, 'root')

  const blogs = await Blog.insertMany(
    helper.initialBlogs.map((blog) => ({ ...blog, user: owner.user._id }))
  )

  owner.user.blogs = blogs.map((blog) => blog._id)
  await owner.user.save()
})

describe('deletion of a blog', () => {
  test('succeeds with status 204 for the creator', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    const ids = blogsAtEnd.map((blog) => blog.id)
    assert(!ids.includes(blogToDelete.id))
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)

    const usersAtEnd = await helper.usersInDb()
    const userBlogIds = usersAtEnd[0].blogs.map((id) => id.toString())
    assert(!userBlogIds.includes(blogToDelete.id))
  })

  test('fails with status 401 if the token is missing', async () => {
    const blogsAtStart = await helper.blogsInDb()

    await api.delete(`/api/blogs/${blogsAtStart[0].id}`).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length)
  })

  test('fails with status 403 if the token belongs to another user', async () => {
    const other = await helper.createUserAndLogin(api, 'other')
    const blogsAtStart = await helper.blogsInDb()

    await api
      .delete(`/api/blogs/${blogsAtStart[0].id}`)
      .set('Authorization', `Bearer ${other.token}`)
      .expect(403)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length)
  })
})

describe('updating a blog', () => {
  test('succeeds in changing the number of likes', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]
    const newLikes = blogToUpdate.likes + 1

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ likes: newLikes })
      .expect(200)

    assert.strictEqual(response.body.likes, newLikes)

    const blogsAtEnd = await helper.blogsInDb()
    const updated = blogsAtEnd.find((blog) => blog.id === blogToUpdate.id)
    assert.strictEqual(updated.likes, newLikes)
  })

  test('fails with status 404 if the blog does not exist', async () => {
    const validNonexistingId = await helper.nonExistingId()

    await api
      .put(`/api/blogs/${validNonexistingId}`)
      .send({ likes: 1 })
      .expect(404)
  })

  test('fails with status 400 if the id is invalid', async () => {
    await api
      .put('/api/blogs/5a3d5da59070081a82a3445')
      .send({ likes: 1 })
      .expect(400)
  })
})

after(async () => {
  await mongoose.connection.close()
})
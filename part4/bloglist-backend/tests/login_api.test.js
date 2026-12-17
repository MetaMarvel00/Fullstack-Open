const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

describe('login', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    await new User({
      username: 'root',
      name: 'Superuser',
      passwordHash,
    }).save()
  })

  test('succeeds with correct credentials and returns a token', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'root', password: 'sekret' })
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.ok(response.body.token)
    assert.strictEqual(response.body.username, 'root')
  })

  test('fails with status 401 if the password is wrong', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'root', password: 'wrong' })
      .expect(401)

    assert.strictEqual(response.body.token, undefined)
    assert(response.body.error.includes('invalid username or password'))
  })

  test('fails with status 401 if the user does not exist', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'nobody', password: 'sekret' })
      .expect(401)

    assert.strictEqual(response.body.token, undefined)
    assert(response.body.error.includes('invalid username or password'))
  })
})

after(async () => {
  await mongoose.connection.close()
})
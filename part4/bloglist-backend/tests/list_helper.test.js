const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

const listWithOneBlog = [
  {
    _id: '1',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'http://a.example',
    likes: 5,
    __v: 0,
  },
]

const blogs = [
  { _id: '1', title: 'React patterns', author: 'Michael Chan', url: 'http://a.example', likes: 7, __v: 0 },
  { _id: '2', title: 'Go To Statement Considered Harmful', author: 'Edsger W. Dijkstra', url: 'http://b.example', likes: 5, __v: 0 },
  { _id: '3', title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'http://c.example', likes: 12, __v: 0 },
  { _id: '4', title: 'First class tests', author: 'Robert C. Martin', url: 'http://d.example', likes: 10, __v: 0 },
  { _id: '5', title: 'TDD harms architecture', author: 'Robert C. Martin', url: 'http://e.example', likes: 0, __v: 0 },
  { _id: '6', title: 'Type wars', author: 'Robert C. Martin', url: 'http://f.example', likes: 2, __v: 0 },
]

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('when list has only one blog, equals the likes of that', () => {
    assert.strictEqual(listHelper.totalLikes(listWithOneBlog), 5)
  })

  test('of a bigger list is calculated right', () => {
    assert.strictEqual(listHelper.totalLikes(blogs), 36)
  })
})

describe('favorite blog', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), null)
  })

  test('of one blog is that blog', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(listWithOneBlog), listWithOneBlog[0])
  })

  test('of a bigger list is the one with most likes', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[2])
  })
})

describe('most blogs', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.mostBlogs([]), null)
  })

  test('of one blog is its author with 1 blog', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(listWithOneBlog), {
      author: 'Edsger W. Dijkstra',
      blogs: 1,
    })
  })

  test('of a bigger list is the author with most blogs', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(blogs), {
      author: 'Robert C. Martin',
      blogs: 3,
    })
  })
})

describe('most likes', () => {
  test('of empty list is null', () => {
    assert.strictEqual(listHelper.mostLikes([]), null)
  })

  test('of one blog is its author with its likes', () => {
    assert.deepStrictEqual(listHelper.mostLikes(listWithOneBlog), {
      author: 'Edsger W. Dijkstra',
      likes: 5,
    })
  })

  test('of a bigger list is the author with most likes', () => {
    assert.deepStrictEqual(listHelper.mostLikes(blogs), {
      author: 'Edsger W. Dijkstra',
      likes: 17,
    })
  })
})
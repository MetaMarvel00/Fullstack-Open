import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('<BlogForm /> calls createBlog with the right details', async () => {
  const createBlog = vi.fn()
  const session = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  await session.type(screen.getByLabelText('title'), 'Form test title')
  await session.type(screen.getByLabelText('author'), 'Form Author')
  await session.type(screen.getByLabelText('url'), 'http://example.com/form')
  await session.click(screen.getByText('create'))

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Form test title',
    author: 'Form Author',
    url: 'http://example.com/form'
  })
})
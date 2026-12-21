import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    id: '1',
    title: 'Testing React components',
    author: 'Test Author',
    url: 'http://example.com/test',
    likes: 7,
    user: { id: 'u1', username: 'peter', name: 'Peter' }
  }
  const loggedUser = { username: 'peter', name: 'Peter' }

  test('renders title and author but not url or likes by default', () => {
    render(
      <Blog
        blog={blog}
        user={loggedUser}
        handleLike={vi.fn()}
        handleRemove={vi.fn()}
      />
    )

    expect(
      screen.getByText('Testing React components', { exact: false })
    ).toBeDefined()
    expect(screen.getByText('Test Author', { exact: false })).toBeDefined()
    expect(screen.queryByText('http://example.com/test')).toBeNull()
    expect(screen.queryByText('likes', { exact: false })).toBeNull()
  })

  test('shows url and likes after the view button is clicked', async () => {
    render(
      <Blog
        blog={blog}
        user={loggedUser}
        handleLike={vi.fn()}
        handleRemove={vi.fn()}
      />
    )

    const session = userEvent.setup()
    await session.click(screen.getByText('view'))

    expect(screen.getByText('http://example.com/test')).toBeDefined()
    expect(screen.getByText('likes 7', { exact: false })).toBeDefined()
  })

  test('calls the like handler twice when like is clicked twice', async () => {
    const handleLike = vi.fn()

    render(
      <Blog
        blog={blog}
        user={loggedUser}
        handleLike={handleLike}
        handleRemove={vi.fn()}
      />
    )

    const session = userEvent.setup()
    await session.click(screen.getByText('view'))

    const likeButton = screen.getByText('like')
    await session.click(likeButton)
    await session.click(likeButton)

    expect(handleLike.mock.calls).toHaveLength(2)
  })
})
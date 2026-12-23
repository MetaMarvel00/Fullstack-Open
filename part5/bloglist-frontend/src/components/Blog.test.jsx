import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog /> single blog view', () => {
  const blog = {
    id: '1',
    title: 'Testing React components',
    author: 'Test Author',
    url: 'http://example.com/test',
    likes: 7,
    user: { id: 'u1', username: 'peter', name: 'Peter' }
  }

  const renderBlog = (user, handleLike = vi.fn()) =>
    render(
      <Blog
        blog={blog}
        user={user}
        handleLike={handleLike}
        handleRemove={vi.fn()}
      />
    )

  test('unauthenticated users see the information and likes, but no buttons', () => {
    renderBlog(null)

    expect(
      screen.getByText('Testing React components', { exact: false })
    ).toBeDefined()
    expect(screen.getByText('Test Author', { exact: false })).toBeDefined()
    expect(screen.getByText('http://example.com/test')).toBeDefined()
    expect(screen.getByText('likes 7', { exact: false })).toBeDefined()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  test('a logged-in user who is not the creator sees only the like button', () => {
    renderBlog({ username: 'other', name: 'Other' })

    expect(screen.getByText('like')).toBeDefined()
    expect(screen.queryByText('remove')).toBeNull()
  })

  test('the creator sees the like and remove buttons', () => {
    renderBlog({ username: 'peter', name: 'Peter' })

    expect(screen.getByText('like')).toBeDefined()
    expect(screen.getByText('remove')).toBeDefined()
  })

  test('clicking like twice calls the like handler twice', async () => {
    const handleLike = vi.fn()
    renderBlog({ username: 'other', name: 'Other' }, handleLike)

    const session = userEvent.setup()
    const likeButton = screen.getByText('like')
    await session.click(likeButton)
    await session.click(likeButton)

    expect(handleLike.mock.calls).toHaveLength(2)
  })
})
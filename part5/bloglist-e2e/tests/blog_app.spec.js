const { test, expect } = require('@playwright/test')
const { loginWith, createBlog, likeBlog } = require('./helper')

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: { name: 'Test User', username: 'tester', password: 'salainen' },
    })
    await request.post('/api/users', {
      data: { name: 'Other User', username: 'other', password: 'salainen' },
    })

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Log in to application' })
    ).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'tester', 'salainen')

      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'tester', 'wrong')

      const error = page.getByText('wrong username or password')
      await expect(error).toBeVisible()
      await expect(error).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Test User logged in')).not.toBeVisible()
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page, 'tester', 'salainen')
      await expect(page.getByText('Test User logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright blog',
        'Test Author',
        'http://example.com/pw'
      )

      await expect(page.getByText('Playwright blog Test Author')).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, 'Like me', 'Test Author', 'http://example.com/like')

      const blog = page.locator('.blog').filter({ hasText: 'Like me Test Author' })
      await blog.getByRole('button', { name: 'view' }).click()
      await expect(blog.getByText('likes 0')).toBeVisible()

      await blog.getByRole('button', { name: 'like', exact: true }).click()
      await expect(blog.getByText('likes 1')).toBeVisible()
    })

    test('the creator can delete a blog', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept())

      await createBlog(page, 'Delete me', 'Test Author', 'http://example.com/del')

      const blog = page.locator('.blog').filter({ hasText: 'Delete me Test Author' })
      await blog.getByRole('button', { name: 'view' }).click()
      await blog.getByRole('button', { name: 'remove' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'Delete me' })
      ).toHaveCount(0)
    })

    test('only the creator sees the remove button', async ({ page }) => {
      await createBlog(page, 'Mine', 'Test Author', 'http://example.com/mine')

      const mine = page.locator('.blog').filter({ hasText: 'Mine Test Author' })
      await mine.getByRole('button', { name: 'view' }).click()
      await expect(mine.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await loginWith(page, 'other', 'salainen')
      await expect(page.getByText('Other User logged in')).toBeVisible()

      const sameBlog = page
        .locator('.blog')
        .filter({ hasText: 'Mine Test Author' })
      await sameBlog.getByRole('button', { name: 'view' }).click()
      await expect(sameBlog.getByText('likes 0')).toBeVisible()
      await expect(
        sameBlog.getByRole('button', { name: 'remove' })
      ).toHaveCount(0)
    })

    test('blogs are ordered by likes, most first', async ({ page }) => {
      await createBlog(page, 'Blog A', 'Tester', 'http://example.com/a')
      await createBlog(page, 'Blog B', 'Tester', 'http://example.com/b')
      await createBlog(page, 'Blog C', 'Tester', 'http://example.com/c')

      await likeBlog(page, 'Blog B Tester', 2)
      await likeBlog(page, 'Blog C Tester', 1)

      const blogs = page.locator('.blog')
      await expect(blogs.nth(0)).toContainText('Blog B')
      await expect(blogs.nth(1)).toContainText('Blog C')
      await expect(blogs.nth(2)).toContainText('Blog A')
    })
  })
})
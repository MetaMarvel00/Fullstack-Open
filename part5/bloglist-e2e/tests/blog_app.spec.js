const { test, expect } = require('@playwright/test')
const { loginWith, createBlog, openBlog } = require('./helper')

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: { name: 'Test User', username: 'tester', password: 'salainen' },
    })

    await page.goto('/')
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

    test('a logged-in user can create a blog', async ({ page }) => {
      await createBlog(
        page,
        'Playwright blog',
        'Test Author',
        'http://example.com/pw'
      )

      await expect(
        page.getByText('a new blog Playwright blog by Test Author added')
      ).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'Playwright blog Test Author' })
      ).toBeVisible()
    })

    test('a logged-in user can like blogs', async ({ page }) => {
      await createBlog(page, 'Like me', 'Test Author', 'http://example.com/like')
      await openBlog(page, 'Like me', 'Test Author')

      await expect(page.getByText('likes 0')).toBeVisible()
      await page.getByRole('button', { name: 'like', exact: true }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('a logged-in user can delete a blog', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept())

      await createBlog(page, 'Delete me', 'Test Author', 'http://example.com/del')
      await openBlog(page, 'Delete me', 'Test Author')
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page.getByText('blog Delete me removed')).toBeVisible()
      await expect(
        page.getByRole('link', { name: 'Delete me Test Author' })
      ).toHaveCount(0)
    })
  })
})
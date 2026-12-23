const { expect } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: 'create new blog' }).click()
  await page.getByLabel('title').fill(title)
  await page.getByLabel('author').fill(author)
  await page.getByLabel('url').fill(url)
  await page.getByRole('button', { name: 'create', exact: true }).click()
  await page
    .locator('.blog')
    .filter({ hasText: `${title} ${author}` })
    .waitFor()
}

const likeBlog = async (page, text, times) => {
  const blog = page.locator('.blog').filter({ hasText: text })
  await blog.getByRole('button', { name: 'view' }).click()

  for (let i = 1; i <= times; i++) {
    await blog.getByRole('button', { name: 'like', exact: true }).click()
    await expect(blog.getByText(`likes ${i}`)).toBeVisible()
  }
}

module.exports = { loginWith, createBlog, likeBlog }
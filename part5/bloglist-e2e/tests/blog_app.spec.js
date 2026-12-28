const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog, blogLink } = require('./helper')

const blog = {
  title: 'React patterns',
  author: 'Michael Chan',
  url: 'https://reactpatterns.com/',
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    // the reset route exists only when the backend runs in test mode
    const reset = await request.post('/api/testing/reset')
    expect(reset.status(), 'the backend on port 3003 is not running in test mode').toBe(204)

    await request.post('/api/users', {
      data: { username: 'mluukkai', name: 'Matti Luukkainen', password: 'salainen' },
    })
    await request.post('/api/users', {
      data: { username: 'hellas', name: 'Arto Hellas', password: 'sekret' },
    })

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()

    await expect(page.getByRole('heading', { name: 'Log in to application' })).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'wrong')

      await expect(page.getByRole('alert')).toHaveText('wrong username or password')
      await expect(page.getByText('Matti Luukkainen logged in')).toHaveCount(0)
    })

    test('is remembered after a reload and forgotten after logging out', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()

      await page.reload()
      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()

      await page.reload()
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
      await createBlog(page, blog)
    })

    test('a new blog can be created', async ({ page }) => {
      await expect(page).toHaveURL('/')
      await expect(page.getByRole('alert')).toHaveText(
        'a new blog React patterns by Michael Chan added'
      )
      await expect(blogLink(page, 'React patterns by Michael Chan')).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await blogLink(page, blog.title).click()
      await expect(page.getByText('0 likes')).toBeVisible()

      await page.getByRole('button', { name: 'like' }).click()

      await expect(page.getByText('1 likes')).toBeVisible()
      await expect(page.getByText('Added by Matti Luukkainen')).toBeVisible()

      // the like is also saved to the backend
      await page.reload()
      await expect(page.getByText('1 likes')).toBeVisible()
    })

    test('the creator can delete a blog', async ({ page }) => {
      await blogLink(page, blog.title).click()

      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page).toHaveURL('/')
      await expect(page.getByRole('alert')).toHaveText('removed React patterns by Michael Chan')
      await expect(blogLink(page, blog.title)).toHaveCount(0)

      // the blog is also gone from the backend
      await page.reload()
      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(blogLink(page, blog.title)).toHaveCount(0)
    })

    test('logging out on the new blog page leads to the blog list', async ({ page }) => {
      await page.getByRole('link', { name: 'new blog' }).click()
      await page.getByRole('button', { name: 'logout' }).click()

      await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
      await expect(page).toHaveURL('/')
    })

    test('double-clicking create adds only one blog', async ({ page }) => {
      await page.route('/api/blogs', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 300))
        await route.continue()
      })

      await page.getByRole('link', { name: 'new blog' }).click()
      await page.getByLabel('title').fill('Type wars')
      await page.getByLabel('author').fill('Robert C. Martin')
      await page.getByLabel('url').fill('https://example.com/')
      await page.getByRole('button', { name: 'create' }).dblclick()

      await expect(page.getByRole('alert')).toContainText('Type wars')
      await page.reload()
      await expect(page.getByRole('listitem')).toHaveCount(2)
    })

    test('a user whose token is no longer valid is logged out', async ({ page }) => {
      await page.evaluate(() => {
        const user = JSON.parse(localStorage.getItem('loggedBlogappUser'))
        localStorage.setItem('loggedBlogappUser', JSON.stringify({ ...user, token: 'old' }))
      })
      await page.reload()
      await blogLink(page, blog.title).click()
      await page.getByRole('button', { name: 'like' }).click()

      await expect(page.getByRole('alert')).toHaveText('token invalid')
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
    })

    test('only the creator sees the remove button', async ({ page }) => {
      await blogLink(page, blog.title).click()
      await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await blogLink(page, blog.title).click()
      await expect(page.getByText('0 likes')).toBeVisible()
      await expect(page.getByRole('button')).toHaveCount(0)

      await loginWith(page, 'hellas', 'sekret')
      await expect(page.getByText('Arto Hellas logged in')).toBeVisible()
      await blogLink(page, blog.title).click()
      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    test('blogs are ordered by likes, most first', async ({ page }) => {
      const likes = { 'Type wars': 1, 'First class tests': 2 }

      for (const [title, count] of Object.entries(likes)) {
        await createBlog(page, { title, author: 'Robert C. Martin', url: 'https://example.com/' })
        await blogLink(page, title).click()
        for (let i = 1; i <= count; i++) {
          await page.getByRole('button', { name: 'like' }).click()
          await expect(page.getByText(`${i} likes`)).toBeVisible()
        }
        await page.getByRole('link', { name: 'blogs' }).click()
      }

      await expect(page.getByRole('listitem')).toHaveText([
        /First class tests/,
        /Type wars/,
        /React patterns/,
      ])
    })
  })
})

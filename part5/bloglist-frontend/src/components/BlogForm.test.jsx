import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import BlogForm from './BlogForm'

test('<BlogForm /> calls createBlog with the details of the new blog', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()
  render(<BlogForm createBlog={createBlog} />)

  await user.type(screen.getByLabelText(/title/), 'React patterns')
  await user.type(screen.getByLabelText(/author/), 'Michael Chan')
  await user.type(screen.getByLabelText(/url/), 'https://reactpatterns.com/')
  await user.click(screen.getByRole('button', { name: 'create' }))

  expect(createBlog).toHaveBeenCalledTimes(1)
  expect(createBlog).toHaveBeenCalledWith({
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
  })
})

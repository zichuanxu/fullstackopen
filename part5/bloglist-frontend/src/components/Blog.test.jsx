import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import Blog from './Blog'

const creator = { username: 'mluukkai', name: 'Matti Luukkainen' }
const otherUser = { username: 'hellas', name: 'Arto Hellas' }

const blog = {
  id: '5a43fde2cbd20b12a2c34e91',
  title: 'React patterns',
  author: 'Michael Chan',
  url: 'https://reactpatterns.com/',
  likes: 7,
  user: creator,
}

const buttonNames = () => screen.queryAllByRole('button').map((button) => button.textContent)

describe('<Blog />', () => {
  test('shows the blog and its likes but no buttons to a user who is not logged in', () => {
    render(<Blog blog={blog} user={null} />)

    expect(screen.getByText('React patterns')).toBeVisible()
    expect(screen.getByText('by Michael Chan')).toBeVisible()
    expect(screen.getByText('https://reactpatterns.com/')).toBeVisible()
    expect(screen.getByText('7 likes')).toBeVisible()
    expect(screen.getByText('Added by Matti Luukkainen')).toBeVisible()
    expect(buttonNames()).toEqual([])
  })

  test('shows only the like button to a logged-in user who is not the creator', () => {
    render(<Blog blog={blog} user={otherUser} />)

    expect(buttonNames()).toEqual(['like'])
  })

  test('shows also the remove button to the creator', () => {
    render(<Blog blog={blog} user={creator} />)

    expect(buttonNames()).toEqual(['like', 'remove'])
  })

  test('calls the event handler twice when like is clicked twice', async () => {
    const onLike = vi.fn()
    const user = userEvent.setup()
    render(<Blog blog={blog} user={otherUser} onLike={onLike} />)

    await user.click(screen.getByRole('button', { name: 'like' }))
    await user.click(screen.getByRole('button', { name: 'like' }))

    expect(onLike).toHaveBeenCalledTimes(2)
  })
})

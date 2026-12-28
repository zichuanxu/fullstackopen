import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import BlogList from './BlogList'

const blogs = [
  { id: '1', title: 'Type wars', author: 'Robert C. Martin', url: 'https://a.example', likes: 2 },
  { id: '2', title: 'React patterns', author: 'Michael Chan', url: 'https://b.example', likes: 7 },
]

test('<BlogList /> shows titles and authors, most liked first, but no urls or likes', () => {
  const { container } = render(<BlogList blogs={blogs} />, { wrapper: MemoryRouter })

  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
    'React patterns by Michael Chan',
    'Type wars by Robert C. Martin',
  ])
  expect(container).not.toHaveTextContent('example')
  expect(container).not.toHaveTextContent('likes')
})

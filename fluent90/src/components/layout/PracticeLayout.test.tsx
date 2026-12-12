import 'fake-indexeddb/auto'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import { resetDbForTests } from '../../storage/db'

beforeEach(() => resetDbForTests())

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
const sideMenu = () => screen.queryByRole('navigation', { name: 'Practice sections' })

describe('Practice side menu', () => {
  it('opens the Practice tab on the dashboard', () => {
    at('/')
    const top = screen.getByRole('navigation', { name: 'Main' })
    expect(within(top).getByRole('link', { name: 'Practice' })).toHaveAttribute('href', '/dashboard')
  })

  it('lists Dashboard, Mock test and Practice, with the current one marked', () => {
    at('/dashboard')
    const links = within(sideMenu()!).getAllByRole('link')
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Dashboard', '/dashboard'],
      ['Mock test', '/mock'],
      ['Practice', '/practice'],
    ])
    expect(links[0]).toHaveAttribute('aria-current', 'page')
    expect(links[1]).not.toHaveAttribute('aria-current')
  })

  it.each([
    ['/mock', 'Mock test'],
    ['/practice', 'Practice'],
    ['/practice/read-aloud', 'Practice'],
  ])('marks the right item on %s', (path, label) => {
    at(path)
    expect(within(sideMenu()!).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page')
  })

  it('leaves the practice screen itself full width, without the menu', () => {
    at('/practice/read-aloud/read-aloud-01')
    expect(sideMenu()).toBeNull()
  })

  it('is not shown outside the Practice section', () => {
    at('/study')
    expect(sideMenu()).toBeNull()
  })
})

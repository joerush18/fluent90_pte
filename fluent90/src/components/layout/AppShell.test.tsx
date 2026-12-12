import 'fake-indexeddb/auto'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import { saveMockSession } from '../../storage/mockSessions'
import { resetDbForTests } from '../../storage/db'
import { readingMcSingle } from '../../content/reading/readingMcSingle'
import ThemeToggle from './ThemeToggle'

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('App shell', () => {
  it('unknown paths show a 404 inside the shell with a link home', async () => {
    const user = userEvent.setup()
    at('/no/such/page')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Back to home' }))
    expect(screen.getByRole('heading', { name: 'Fluent90' })).toBeInTheDocument()
  })

  it('/mock/:id renders without the app navigation', async () => {
    await resetDbForTests()
    await saveMockSession({
      id: 'shell1',
      kind: 'reading',
      itemIds: [readingMcSingle[0].id],
      currentIndex: 0,
      startedAt: Date.now(),
      sectionDeadlines: { reading: Date.now() + 30 * 60_000 },
      begun: true,
    })
    at('/mock/shell1')
    expect(await screen.findByRole('button', { name: 'Resume test' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
  })

  it('has four top-bar links in order and is not pinned', () => {
    at('/settings')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['Home', 'Practice', 'Study', 'Settings'])
    expect(nav.closest('header')!.className).not.toContain('sticky')
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(screen.getAllByRole('button', { name: 'Dark mode' })).toHaveLength(1)
    expect(within(nav).getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
  })

  it.each(['/dashboard', '/mock', '/practice'])('marks Practice active on %s', (path) => {
    at(path)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Practice' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('marks Study active on study pages', () => {
    at('/study')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Study' })).toHaveAttribute('aria-current', 'page')
  })

  it('scrolls the current page link into view in the top bar (phones swipe the row)', () => {
    const spy = vi.fn()
    Element.prototype.scrollIntoView = spy
    at('/settings')
    expect(spy).toHaveBeenCalled()
    expect(spy.mock.contexts.at(-1)).toBe(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Settings' }))
    expect(spy.mock.calls.at(-1)?.[0]).toMatchObject({ block: 'nearest', inline: 'nearest' })
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('shows Back to top only after scrolling a screen, and scrolls up', async () => {
    const user = userEvent.setup()
    const scrollTo = vi.fn()
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo
    at('/settings')
    const focus = vi.spyOn(document.getElementById('main')!, 'focus')
    scrollTo.mockClear() // the page-start scroll on mount is not the button's
    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull()
    Object.defineProperty(window, 'scrollY', { value: window.innerHeight + 1, configurable: true })
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    await user.click(screen.getByRole('button', { name: 'Back to top' }))
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    // Chrome cancels a smooth scroll when focus moves afterwards, so focus must come first.
    expect(focus.mock.invocationCallOrder[0]).toBeLessThan(scrollTo.mock.invocationCallOrder[0])
    focus.mockRestore()
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
  })

  it('starts each new page at the top', async () => {
    const user = userEvent.setup()
    const scrollTo = vi.fn()
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo
    at('/settings')
    scrollTo.mockClear()
    await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Study' }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('leaves room under the page so Back to top never covers a bottom-right button', () => {
    at('/settings')
    expect(document.getElementById('main')!.className).toMatch(/(^|\s)pb-24(\s|$)/)
  })

  it('gives the theme button a 44px outlined tap target', () => {
    at('/settings')
    const cls = screen.getByRole('button', { name: 'Dark mode' }).className
    expect(cls).toContain('h-11')
    expect(cls).toContain('w-11')
    expect(cls).toContain('border-[3px]')
  })

  it('shows the Pearson disclaimer once, in the footer', () => {
    at('/settings')
    const notes = screen.getAllByText('Not affiliated with Pearson. All practice content is original.')
    expect(notes).toHaveLength(1)
    expect(screen.getByRole('contentinfo')).toContainElement(notes[0])
  })

  it('has a skip link to the main content', () => {
    at('/')
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
    expect(document.getElementById('main')).toBeInTheDocument()
  })
})

describe('ThemeToggle', () => {
  it('reports its state with aria-pressed and saves the choice', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)
    const btn = screen.getByRole('button', { name: 'Dark mode' })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    await user.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('fluent90.theme')).toBe('dark')
  })

  it('still switches when localStorage throws', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    const user = userEvent.setup()
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button', { name: 'Dark mode' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true')
  })
})

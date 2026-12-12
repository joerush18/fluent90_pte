import { render, screen } from '@testing-library/react'
import ExamShell from '../exam/ExamShell'
import Button from './Button'
import { SECTION_ACCENTS } from '../../domain/sections'

describe('Button', () => {
  it('uses the outlined clay button in the app', () => {
    render(
      <>
        <Button variant="primary">Go</Button>
        <Button>Other</Button>
        <Button size="sm">Small</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Go' }).className).toMatch(/\bclay-btn\b.*\bclay-btn-primary\b/)
    expect(screen.getByRole('button', { name: 'Other' }).className).toMatch(/\bclay-btn-ghost\b/)
    // Small buttons still meet the 44px tap target.
    expect(screen.getByRole('button', { name: 'Small' }).className).toContain('!min-h-[44px]')
  })

  it('stays flat inside the mock exam frame', () => {
    render(
      <ExamShell title="Test" remainingSec={null}>
        <Button variant="primary">In exam</Button>
      </ExamShell>,
    )
    expect(screen.getByRole('button', { name: 'In exam' }).className).not.toMatch(/\bclay/)
  })
})

describe('section badges', () => {
  it('are outlined pastel tiles with ink text', () => {
    for (const cls of Object.values(SECTION_ACCENTS)) {
      expect(cls).toContain('border-ink')
      expect(cls).toContain('text-ink')
    }
  })
})

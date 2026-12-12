import { render } from '@testing-library/react'
import ImageChart, { describeChart, type ChartSpec } from './ImageChart'

const SPECS: ChartSpec[] = [
  {
    kind: 'bar',
    title: 'Bicycle trips per day',
    data: { unit: 'thousand', labels: ['Mon', 'Tue', 'Wed'], series: [{ name: 'City A', values: [12, 15, 9] }] },
  },
  {
    kind: 'line',
    title: 'Average rainfall',
    data: {
      unit: 'mm',
      labels: ['Jan', 'Feb', 'Mar', 'Apr'],
      series: [
        { name: 'North', values: [80, 70, 60, 40] },
        { name: 'South', values: [20, 30, 50, 65] },
      ],
    },
  },
  {
    kind: 'pie',
    title: 'Household spending',
    data: { slices: [{ label: 'Housing', value: 40 }, { label: 'Food', value: 35 }, { label: 'Other', value: 25 }] },
  },
  {
    kind: 'table',
    title: 'Library opening hours',
    data: { columns: ['Day', 'Opens', 'Closes'], rows: [['Monday', '8 am', '10 pm'], ['Sunday', '10 am', '6 pm']] },
  },
  { kind: 'process', title: 'Recycling glass', data: { steps: ['Collect', 'Sort by colour', 'Crush', 'Melt', 'Mould'] } },
  {
    kind: 'map',
    title: 'Campus plan',
    data: {
      areas: [
        { label: 'Library', x: 10, y: 10, w: 30, h: 30, tone: 'building' },
        { label: 'Lake', x: 50, y: 50, w: 40, h: 40, tone: 'water' },
      ],
    },
  },
]

describe('ImageChart', () => {
  it.each(SPECS.map((s) => [s.kind, s] as const))('renders an <svg> with title for %s', (_kind, spec) => {
    const { container, getByRole } = render(<ImageChart chart={spec} />)
    const svg = container.querySelector('svg')!
    expect(svg).toBeInTheDocument()
    expect(svg.querySelector('title')).toHaveTextContent(spec.title)
    const img = getByRole('img', { name: spec.title })
    // The text summary is linked with aria-describedby and is in the DOM.
    const descId = img.getAttribute('aria-describedby')!
    const desc = container.ownerDocument.getElementById(descId)
    expect(desc).toHaveTextContent(describeChart(spec))
    // Colours follow the theme instead of being hard-coded black.
    expect(svg.outerHTML).not.toMatch(/fill="#000|fill="black/)
  })

  it('the summary carries the data, so screen readers get the figures', () => {
    expect(describeChart(SPECS[0])).toMatch(/Mon.*12/)
    expect(describeChart(SPECS[2])).toMatch(/Housing 40%/)
    expect(describeChart(SPECS[4])).toMatch(/Collect.*Mould/)
  })
})

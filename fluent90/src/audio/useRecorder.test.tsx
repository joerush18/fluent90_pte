import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act, render, screen } from '@testing-library/react'
import { useRecorder } from './useRecorder'
import MicNotice from '../components/flow/MicNotice'

afterEach(() => {
  vi.unstubAllGlobals()
  Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true })
})

function mockDevices(getUserMedia: () => Promise<unknown>) {
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true })
  vi.stubGlobal('MediaRecorder', class { static isTypeSupported() { return true } })
}

describe('useRecorder errors', () => {
  it("sets error 'denied' when getUserMedia rejects NotAllowedError", async () => {
    mockDevices(() => Promise.reject(new DOMException('no', 'NotAllowedError')))
    const { result } = renderHook(() => useRecorder({ maxSec: 40 }))
    await act(async () => { await result.current.start() })
    expect(result.current.state).toBe('error')
    expect(result.current.error).toBe('denied')
  })
  it("maps NotFoundError to 'no-mic'", async () => {
    mockDevices(() => Promise.reject(new DOMException('x', 'NotFoundError')))
    const { result } = renderHook(() => useRecorder({ maxSec: 40 }))
    await act(async () => { await result.current.start() })
    expect(result.current.error).toBe('no-mic')
  })
  it("reports 'unsupported' without mediaDevices", async () => {
    const { result } = renderHook(() => useRecorder({ maxSec: 40 }))
    await act(async () => { await result.current.start() })
    expect(result.current.error).toBe('unsupported')
  })
})

describe('MicNotice', () => {
  it('denied shows blocked copy and a Skip question button', () => {
    const onSkip = vi.fn()
    render(<MicNotice error="denied" onSkip={onSkip} />)
    expect(screen.getByText('Microphone access is blocked')).toBeInTheDocument()
    screen.getByRole('button', { name: 'Skip question' }).click()
    expect(onSkip).toHaveBeenCalled()
  })
  it('no-mic and unsupported copy', () => {
    const { rerender } = render(<MicNotice error="no-mic" onSkip={() => {}} />)
    expect(screen.getByText('No microphone found')).toBeInTheDocument()
    rerender(<MicNotice error="unsupported" onSkip={() => {}} />)
    expect(screen.getByText(/use Chrome or Edge/)).toBeInTheDocument()
  })
})

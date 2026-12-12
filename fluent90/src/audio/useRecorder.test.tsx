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
  it("maps NotReadableError (mic in use) to 'busy', not 'unsupported'", async () => {
    mockDevices(() => Promise.reject(new DOMException('x', 'NotReadableError')))
    const { result } = renderHook(() => useRecorder({ maxSec: 40 }))
    await act(async () => { await result.current.start() })
    expect(result.current.error).toBe('busy')
  })
  it("reports 'unsupported' without mediaDevices", async () => {
    const { result } = renderHook(() => useRecorder({ maxSec: 40 }))
    await act(async () => { await result.current.start() })
    expect(result.current.error).toBe('unsupported')
  })
})

describe('useRecorder overlapping start', () => {
  it('two overlapping start() calls leave one live stream and stop the first', async () => {
    const streams: { stopped: boolean; getTracks: () => { stop: () => void }[] }[] = []
    const resolvers: (() => void)[] = []
    mockDevices(() => new Promise((res) => {
      const st = { stopped: false, getTracks: () => [{ stop: () => { st.stopped = true } }] }
      streams.push(st)
      resolvers.push(() => res(st))
    }))
    class MR {
      state = 'inactive'; mimeType = 'audio/webm'
      ondataavailable: unknown; onstop: (() => void) | null = null
      start() { this.state = 'recording' }
      stop() { this.state = 'inactive'; this.onstop?.() }
      static isTypeSupported() { return true }
    }
    vi.stubGlobal('MediaRecorder', MR)
    const { result } = renderHook(() => useRecorder({ maxSec: 40 }))
    let p1!: Promise<void>, p2!: Promise<void>
    act(() => { p1 = result.current.start(); p2 = result.current.start() })
    await act(async () => { resolvers[0](); resolvers[1](); await Promise.all([p1, p2]) })
    expect(streams[0].stopped).toBe(true)
    expect(streams[1].stopped).toBe(false)
    expect(result.current.state).toBe('recording')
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
    rerender(<MicNotice error="busy" onSkip={() => {}} />)
    expect(screen.getByText('Your microphone is busy')).toBeInTheDocument()
    expect(screen.queryByText(/Chrome or Edge/)).not.toBeInTheDocument()
  })
})

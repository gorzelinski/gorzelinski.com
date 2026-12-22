import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useReducedMotion } from '@/hooks'
import { Typewriter } from '../typewriter'

vi.mock('@/hooks', () => ({
  useReducedMotion: vi.fn()
}))

const useReducedMotionMock = vi.mocked(useReducedMotion)

vi.useFakeTimers()

describe('Typewriter', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    useReducedMotionMock.mockReturnValue(false)

    const words = ['Hello']
    render(<Typewriter words={words} />)

    words[0].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    const text = screen.getByText('Hello')

    expect(text).toBeInTheDocument()
  })

  it('renders the last word if reduced motion is on', () => {
    useReducedMotionMock.mockReturnValue(true)

    render(<Typewriter words={['Hello', 'World']} />)

    act(() => vi.advanceTimersToNextTimer())

    const text = screen.getByText('World')

    expect(text).toBeInTheDocument()
  })

  it('renders the second word after typing (and deleting) the first word', () => {
    useReducedMotionMock.mockReturnValue(false)

    const words = ['Hello', 'World']
    render(<Typewriter words={words} />)

    // Writing 'Hello'
    words[0].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    expect(screen.getByText('Hello')).toBeInTheDocument()

    // Setting the phase to 'deleting'
    act(() => vi.advanceTimersToNextTimer())
    // Deleting 'Hello'
    words[0].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    expect(screen.queryByText('Hello')).not.toBeInTheDocument()

    // Writing 'World'
    words[1].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    expect(screen.getByText('World')).toBeInTheDocument()
  })

  it('renders the same word in the loop mode', () => {
    useReducedMotionMock.mockReturnValue(false)

    const words = ['Hello']
    render(<Typewriter words={words} loop={true} />)

    // Writing 'Hello'
    words[0].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    expect(screen.getByText('Hello')).toBeInTheDocument()

    // Setting the phase to 'deleting'
    act(() => vi.advanceTimersToNextTimer())
    // Deleting 'Hello'
    words[0].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    expect(screen.queryByText('Hello')).not.toBeInTheDocument()

    // Writing 'Hello' again
    words[0].split('').forEach(() => {
      act(() => vi.advanceTimersToNextTimer())
    })

    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('preserves the intervals between phases and stops on the last word', () => {
    useReducedMotionMock.mockReturnValue(false)

    const { container } = render(
      <Typewriter
        words={['A', 'B']}
        typingInterval={100}
        pausingInterval={500}
        deletingInterval={50}
      />
    )
    const text = container.querySelector('span')

    act(() => vi.advanceTimersByTime(99))
    expect(text).toBeEmptyDOMElement()

    act(() => vi.advanceTimersByTime(1))
    expect(text).toHaveTextContent('A')

    act(() => vi.advanceTimersByTime(500))
    expect(text).toHaveTextContent('A')

    act(() => vi.advanceTimersByTime(49))
    expect(text).toHaveTextContent('A')

    act(() => vi.advanceTimersByTime(1))
    expect(text).toBeEmptyDOMElement()

    act(() => vi.advanceTimersByTime(99))
    expect(text).toBeEmptyDOMElement()

    act(() => vi.advanceTimersByTime(1))
    expect(text).toHaveTextContent('B')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('cancels pending typing when reduced motion is enabled', () => {
    useReducedMotionMock.mockReturnValue(false)

    const words = ['Hello', 'World']
    const { rerender } = render(<Typewriter words={words} />)

    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByText('H')).toBeInTheDocument()

    useReducedMotionMock.mockReturnValue(true)
    rerender(<Typewriter words={words} />)

    expect(screen.getByText('World')).toBeInTheDocument()
    expect(vi.getTimerCount()).toBe(0)

    useReducedMotionMock.mockReturnValue(false)
    rerender(<Typewriter words={words} />)

    expect(screen.getByText('H')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByText('He')).toBeInTheDocument()
  })
})

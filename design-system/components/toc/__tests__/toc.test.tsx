import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import dictionary from '@/dictionaries/en.json'
import { useHeadings, useScrollToHeading } from '@/hooks'
import { useScroll } from '@/providers'
import { Toc } from '../toc'

const ariaLabel = dictionary.component.toc.ariaLabel
const tocTree = [
  {
    id: 'heading-1',
    text: 'Heading 1',
    children: [{ id: 'heading-2', text: 'Heading 2', children: [] }]
  }
]

vi.mock('@/hooks', () => ({
  useHeadings: vi.fn(),
  useScrollToHeading: vi.fn()
}))

vi.mock('@/providers', () => ({
  useScroll: vi.fn()
}))

const useScrollMock = vi.mocked(useScroll)
const useHeadingsMock = vi.mocked(useHeadings)
const useScrollToHeadingMock = vi.mocked(useScrollToHeading)

describe('Toc', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it("doesn't render without headings", () => {
    useHeadingsMock.mockReturnValue({
      activeID: 'heading-1'
    })
    useScrollMock.mockReturnValue({ direction: 'up', progress: 50 })
    useScrollToHeadingMock.mockReturnValue({ current: null })

    render(<Toc nodes={[]} ariaLabel={ariaLabel} />)

    const toc = screen.queryByRole('navigation')

    expect(toc).not.toBeInTheDocument()
  })

  it('renders correctly', async () => {
    useHeadingsMock.mockReturnValue({
      activeID: 'heading-1'
    })
    useScrollMock.mockReturnValue({ direction: 'up', progress: 50 })
    useScrollToHeadingMock.mockReturnValue({ current: null })

    render(<Toc nodes={tocTree} ariaLabel={ariaLabel} />)

    const toc = screen.getByRole('navigation')
    const h2 = screen.getByRole('link', { name: 'Heading 1' })
    const h3 = screen.getByRole('link', { name: 'Heading 2' })

    expect(toc).toBeInTheDocument()
    expect(toc).toHaveAttribute('aria-label', ariaLabel)
    expect(toc).toHaveClass('op_100')
    expect(h2).toBeInTheDocument()
    expect(h2).toHaveAttribute('href', '#heading-1')
    expect(h3).toBeInTheDocument()
    expect(h3).toHaveAttribute('href', '#heading-2')

    const h2Li = h2.closest('li')
    const nestedList = h2Li?.querySelector('ol')

    expect(nestedList).not.toBeNull()
    expect(nestedList?.querySelector('a[href="#heading-2"]')).not.toBeNull()
  })

  it('hides the toc when progress is less than 5', async () => {
    useHeadingsMock.mockReturnValue({
      activeID: 'heading-1'
    })
    useScrollMock.mockReturnValue({ direction: 'up', progress: 4 })
    useScrollToHeadingMock.mockReturnValue({ current: null })

    render(<Toc nodes={tocTree} ariaLabel={ariaLabel} />)

    const toc = screen.getByRole('navigation')

    expect(toc).toHaveClass('op_0')
  })

  it('calls useScrollToHeading with activeID', () => {
    useHeadingsMock.mockReturnValue({
      activeID: 'heading-1'
    })
    useScrollMock.mockReturnValue({ direction: 'up', progress: 50 })
    useScrollToHeadingMock.mockReturnValue({ current: null })

    render(<Toc nodes={tocTree} ariaLabel={ariaLabel} />)

    expect(useHeadingsMock).toHaveBeenCalledWith(tocTree)
    expect(useScrollToHeadingMock).toHaveBeenCalledWith('heading-1')
  })
})

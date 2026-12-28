import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { TocElement } from '../toc-element'

const heading = { id: 'heading-1', text: 'Heading 1' }

describe('TocElement', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders correctly', () => {
    render(<TocElement activeID="heading-1" heading={heading} />)

    const link = screen.getByRole('link', { name: 'Heading 1' })

    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '#heading-1')
  })

  it('adds active class when active', () => {
    render(<TocElement activeID="heading-1" heading={heading} />)

    const link = screen.getByRole('link', { name: 'Heading 1' })

    expect(link).toHaveClass('active-subtle')
  })

  it("doesn't add active class when not active", () => {
    render(<TocElement activeID="heading-2" heading={heading} />)

    const link = screen.getByRole('link', { name: 'Heading 1' })

    expect(link).not.toHaveClass('active-subtle')
  })
})

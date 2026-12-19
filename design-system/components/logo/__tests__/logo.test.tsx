import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Logo } from '../logo'

describe('Logo', () => {
  afterEach(() => {
    cleanup()
  })

  it('includes the visible text and label in the accessible name', () => {
    render(<Logo ariaLabel="Matthew Gorzelinski" lang="pl" />)

    const logo = screen.getByRole('link', { name: 'MG - Matthew Gorzelinski' })

    expect(logo).toBeInTheDocument()
    expect(logo).toHaveAttribute('href', '/pl')
    expect(logo).toHaveTextContent('MG')
  })
})

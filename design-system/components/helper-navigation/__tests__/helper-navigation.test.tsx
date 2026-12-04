import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import dictionary from '@/dictionaries/en.json'
import { HelperNavigation } from '../helper-navigation'

vi.mock('@/hooks', () => ({
  useTheme: () => ({
    theme: 'system',
    setTheme: vi.fn()
  })
}))

describe('HelperNavigation', () => {
  it('renders logo and theme switch', () => {
    render(
      <HelperNavigation
        ariaLabel="Helper navigation"
        lang="en"
        logoAriaLabel="Matthew Gorzelinski"
        themeDictionary={dictionary.component.themeSwitch}
      />
    )

    const nav = screen.getByRole('navigation', { name: 'Helper navigation' })
    const logo = screen.getByText('MG')
    const themeSwitch = screen.getByRole('group', { name: 'Theme' })

    expect(nav).toBeInTheDocument()
    expect(logo).toHaveAttribute('href', '/')
    expect(themeSwitch).toBeInTheDocument()
  })
})

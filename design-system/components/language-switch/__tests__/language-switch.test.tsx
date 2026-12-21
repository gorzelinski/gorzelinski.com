import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { i18n } from '@/i18n.config'
import { LanguageSwitch } from '../language-switch'

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn()
}))

vi.mock('next/navigation', () => ({
  usePathname
}))

describe('LanguageSwitch', () => {
  beforeEach(() => {
    usePathname.mockReturnValue('/about/')
  })

  afterEach(() => {
    cleanup()
    usePathname.mockReset()
  })

  it('renders the correct number of buttons', () => {
    render(<LanguageSwitch lang="en" />)

    const buttons = screen.getAllByRole('link')

    expect(buttons).toHaveLength(2)
  })

  it('renders the correct button text', () => {
    render(<LanguageSwitch lang="en" />)

    const languages = ['English', 'Polski']
    const buttons = screen.getAllByRole('link')

    buttons.forEach((button, index) => {
      expect(button).toHaveTextContent(languages[index])
    })
  })

  it('renders the correct lang attribute', () => {
    render(<LanguageSwitch lang="en" />)

    const buttons = screen.getAllByRole('link')

    buttons.forEach((button, index) => {
      expect(button).toHaveAttribute('lang', i18n.locales[index])
    })
  })

  it('renders the correct href attribute', () => {
    render(<LanguageSwitch lang="en" />)

    const englishButton = screen.getByText('English')
    const polishButton = screen.getByText('Polski')

    expect(englishButton).toHaveAttribute('href', '/about/')
    expect(polishButton).toHaveAttribute('href', '/pl/about/')
  })

  it('renders the correct hrefLang attribute', () => {
    render(<LanguageSwitch lang="en" />)

    const buttons = screen.getAllByRole('link')

    buttons.forEach((button, index) => {
      expect(button).toHaveAttribute('hrefLang', i18n.locales[index])
    })
  })

  it.each([
    { lang: 'en', pathname: '/about/', active: 'English' },
    { lang: 'en', pathname: '/en/about/', active: 'English' },
    { lang: 'en', pathname: '/en/', active: 'English' },
    { lang: 'pl', pathname: '/pl/about/', active: 'Polski' }
  ] as const)(
    'marks $active active for $pathname',
    ({ lang, pathname, active }) => {
      usePathname.mockReturnValue(pathname)
      render(<LanguageSwitch lang={lang} />)

      expect(screen.getByRole('link', { name: active })).toHaveClass('active')
      expect(
        screen.getByRole('link', {
          name: active === 'English' ? 'Polski' : 'English'
        })
      ).not.toHaveClass('active')
    }
  )
})

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MainNavigation } from '../main-navigation'

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn(() => '/')
}))

vi.mock('next/navigation', () => ({
  usePathname
}))

const links = {
  portfolio: 'Portfolio',
  about: 'About',
  blog: 'Blog',
  contact: 'Contact'
}

describe('MainNavigation', () => {
  afterEach(() => {
    cleanup()
    usePathname.mockReset()
    usePathname.mockReturnValue('/')
  })

  it('renders all navigation links', () => {
    render(
      <MainNavigation ariaLabel="Main navigation" lang="en" links={links} />
    )

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    const portfolio = screen.getByText('Portfolio')
    const about = screen.getByText('About')
    const blog = screen.getByText('Blog')
    const contact = screen.getByText('Contact')

    expect(nav).toBeInTheDocument()
    expect(portfolio).toHaveAttribute('href', '/portfolio')
    expect(about).toHaveAttribute('href', '/about')
    expect(blog).toHaveAttribute('href', '/blog')
    expect(contact).toHaveAttribute('href', '#contact')
  })

  it.each([
    { lang: 'en', path: '/en/about/', name: 'About', active: 'active' },
    { lang: 'en', path: '/about/', name: 'About', active: 'active' },
    { lang: 'en', path: '/en/blog/', name: 'Blog', active: 'active' },
    {
      lang: 'en',
      path: '/en/blog/hello-world/',
      name: 'Blog',
      active: 'active-subtle'
    },
    {
      lang: 'pl',
      path: '/pl/blog/hello-world/',
      name: 'Blog',
      active: 'active-subtle'
    }
  ] as const)(
    'marks $name $active for $path',
    ({ lang, path, name, active }) => {
      usePathname.mockReturnValue(path)
      render(
        <MainNavigation ariaLabel="Main navigation" lang={lang} links={links} />
      )

      expect(screen.getByRole('link', { name })).toHaveClass(active)
    }
  )
})

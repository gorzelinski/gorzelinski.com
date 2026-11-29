import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import dictionary from '@/dictionaries/en.json'
import { useTheme } from '@/hooks'
import { ThemeSwitch } from '../theme-switch'

vi.mock('@/hooks', () => ({
  useTheme: vi.fn()
}))

const useThemeMock = vi.mocked(useTheme)
const themeDictionary = dictionary.component.themeSwitch

describe('ThemeSwitch', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('renders a labelled group with three radios', () => {
    useThemeMock.mockReturnValue({ theme: 'system', setTheme: vi.fn() })

    render(<ThemeSwitch dictionary={themeDictionary} />)

    const group = screen.getByRole('group', { name: 'Theme' })
    const radios = screen.getAllByRole('radio')

    expect(group).toBeInTheDocument()
    expect(radios).toHaveLength(3)
    expect(screen.getByRole('radio', { name: 'Light' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'System' })).toBeInTheDocument()
  })

  it('checks the radio of the current theme', () => {
    useThemeMock.mockReturnValue({ theme: 'dark', setTheme: vi.fn() })

    render(<ThemeSwitch dictionary={themeDictionary} />)

    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Light' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'System' })).not.toBeChecked()
  })

  it('checks no radio while the theme is unknown', () => {
    useThemeMock.mockReturnValue({ theme: null, setTheme: vi.fn() })

    render(<ThemeSwitch dictionary={themeDictionary} />)

    screen
      .getAllByRole('radio')
      .forEach((radio) => expect(radio).not.toBeChecked())
  })

  it('sets the selected theme', () => {
    const setTheme = vi.fn()
    useThemeMock.mockReturnValue({ theme: 'system', setTheme })

    render(<ThemeSwitch dictionary={themeDictionary} />)

    fireEvent.click(screen.getByRole('radio', { name: 'Light' }))

    expect(setTheme).toHaveBeenCalledWith('light')
  })

  it('shows a tooltip on each option', () => {
    useThemeMock.mockReturnValue({ theme: 'system', setTheme: vi.fn() })

    render(<ThemeSwitch dictionary={themeDictionary} />)

    expect(screen.getByTitle('Light')).toBeInTheDocument()
    expect(screen.getByTitle('Dark')).toBeInTheDocument()
    expect(screen.getByTitle('System')).toBeInTheDocument()
  })
})

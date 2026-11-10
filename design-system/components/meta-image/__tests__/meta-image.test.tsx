import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MetaImage } from '../meta-image'

describe('Meta image', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders correctly', () => {
    render(<MetaImage title="Meta title" subtitle="Meta subtitle" />)

    const logo = screen.getByRole('img')
    const title = screen.getByText('Meta title')
    const subtitle = screen.getByText('Meta subtitle')

    expect(logo).toBeInTheDocument()
    expect(title).toBeInTheDocument()
    expect(subtitle).toBeInTheDocument()
  })

  it('uses the light theme colors', () => {
    render(<MetaImage title="Meta title" subtitle="Meta subtitle" />)

    const title = screen.getByText('Meta title')
    const subtitle = screen.getByText('Meta subtitle')
    const background = title.parentElement?.parentElement

    expect(title).toHaveStyle({
      color: 'hsl(208, 7%, 0%)'
    })
    expect(subtitle).toHaveStyle({
      color: 'hsl(208, 7%, 42%)'
    })
    expect(background).toHaveStyle({
      backgroundColor: 'hsl(208, 7%, 98%)'
    })
  })

  it('does not display the background image by default', () => {
    render(<MetaImage title="Meta title" subtitle="Meta subtitle" />)

    expect(screen.queryByRole('presentation')).not.toBeInTheDocument()
  })

  it('displays the faded background image if provided', () => {
    render(
      <MetaImage
        title="Meta title"
        subtitle="Meta subtitle"
        backgroundURL="https://example.com/image.jpg"
      />
    )

    const backgroundImage = screen.getByRole('presentation')

    expect(backgroundImage).toHaveAttribute(
      'src',
      'https://example.com/image.jpg'
    )
    expect(backgroundImage).toHaveStyle({ opacity: '0.2' })
  })
})

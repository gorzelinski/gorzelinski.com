import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { TocList } from '../toc-list'

const h2 = { id: 'heading-1', text: 'Heading 1' }
const h3 = { id: 'heading-2', text: 'Heading 2' }
const h4 = { id: 'heading-3', text: 'Heading 3' }

describe('TocList', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders a flat list of links', () => {
    render(
      <TocList
        activeID={null}
        nodes={[
          { ...h2, children: [] },
          { ...h3, children: [] }
        ]}
      />
    )

    expect(screen.getByRole('link', { name: 'Heading 1' })).toHaveAttribute(
      'href',
      '#heading-1'
    )
    expect(screen.getByRole('link', { name: 'Heading 2' })).toHaveAttribute(
      'href',
      '#heading-2'
    )
  })

  it('renders nested lists under the correct parent', () => {
    render(
      <TocList
        activeID={null}
        nodes={[
          {
            ...h2,
            children: [
              {
                ...h3,
                children: [{ ...h4, children: [] }]
              }
            ]
          }
        ]}
      />
    )

    const h2Link = screen.getByRole('link', { name: 'Heading 1' })
    const h2Li = h2Link.closest('li')
    const nestedList = h2Li?.querySelector('ol')

    expect(nestedList).not.toBeNull()
    expect(nestedList?.querySelector('a[href="#heading-2"]')).not.toBeNull()
    expect(nestedList?.querySelector('ol a[href="#heading-3"]')).not.toBeNull()
  })

  it('marks the active heading link', () => {
    render(
      <TocList
        activeID="heading-2"
        nodes={[
          {
            ...h2,
            children: [{ ...h3, children: [] }]
          }
        ]}
      />
    )

    const activeLink = screen.getByRole('link', { name: 'Heading 2' })
    const inactiveLink = screen.getByRole('link', { name: 'Heading 1' })

    expect(activeLink).toHaveClass('active-subtle')
    expect(inactiveLink).not.toHaveClass('active-subtle')
  })
})

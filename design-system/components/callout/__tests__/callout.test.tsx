import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Callout } from '../callout'

describe('Callout', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders the default variant', () => {
    render(<Callout />)

    expect(screen.getByTestId('information-circle')).toBeInTheDocument()
  })

  it('renders the success variant', () => {
    render(<Callout variant="success" />)

    expect(screen.getByTestId('checkmark-circle')).toBeInTheDocument()
  })

  it('renders the warning variant', () => {
    render(<Callout variant="warning" />)

    expect(screen.getByTestId('warning')).toBeInTheDocument()
  })

  it('renders the danger variant', () => {
    render(<Callout variant="danger" />)

    expect(screen.getByTestId('alert-circle')).toBeInTheDocument()
  })

  it('renders children', () => {
    render(<Callout>Children</Callout>)

    expect(screen.getByText('Children')).toBeInTheDocument()
  })

  it('renders the title when provided', () => {
    render(<Callout title="Title">Children</Callout>)

    expect(screen.getByText('Title')).toBeInTheDocument()
  })

  it('names the note after its title', () => {
    render(<Callout title="Title">Children</Callout>)

    expect(screen.getByRole('note', { name: 'Title' })).toBeInTheDocument()
  })

  it('renders the title as a paragraph, not a heading', () => {
    render(<Callout title="Title">Children</Callout>)

    expect(screen.getByText('Title').tagName).toBe('P')
  })
})

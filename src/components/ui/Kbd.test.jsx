import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Kbd from './Kbd.jsx'

describe('Kbd', () => {
  it('renders key text', () => {
    render(<Kbd>⌘K</Kbd>)
    expect(screen.getByText('⌘K').tagName).toBe('KBD')
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the app title', () => {
    // Render the component into a simulated browser document
    render(<App />)

    // Find the heading the way a user sees it, by its role and text
    expect(
      screen.getByRole('heading', { name: 'Flashcards' }),
    ).toBeInTheDocument()
  })
})

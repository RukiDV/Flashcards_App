import { render, screen } from '@testing-library/react'
import { SWRConfig } from 'swr'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('renders the title and the login button when nobody is logged in', async () => {
    // No backend in tests: fake fetch answering "401 not logged in"
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 401 })),
    )

    // A fresh SWR cache for every test, so tests don't affect each other
    render(
      <SWRConfig value={{ provider: () => new Map() }}>
        <App />
      </SWRConfig>,
    )

    expect(
      screen.getByRole('heading', { name: 'Flashcards' }),
    ).toBeInTheDocument()
    // findBy... waits until the element appears (the fetch is async)
    expect(
      await screen.findByRole('button', { name: 'Log in with GitHub' }),
    ).toBeInTheDocument()
  })
})

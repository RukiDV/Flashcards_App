import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SWRConfig } from 'swr'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Cards from './Cards'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Cards filter', () => {
  it('asks the API for the not known cards when "Not known" is clicked', async () => {
    // No backend in tests: every request is answered with an empty list
    const fakeFetch = vi.fn().mockImplementation(
      async () =>
        new Response('[]', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    )
    vi.stubGlobal('fetch', fakeFetch)
    const user = userEvent.setup()

    // A fresh SWR cache, so earlier tests cannot answer the request
    render(
      <SWRConfig value={{ provider: () => new Map() }}>
        <Cards userName="Test User" />
      </SWRConfig>,
    )

    // At first all cards are loaded
    expect(await screen.findByText(/no cards yet/i)).toBeInTheDocument()
    expect(fakeFetch).toHaveBeenCalledWith('/api/cards')

    await user.click(screen.getByRole('button', { name: 'Not known' }))

    // The filter is part of the address; the backend does the filtering
    expect(fakeFetch).toHaveBeenCalledWith('/api/cards?known=false')
    expect(
      await screen.findByText('No cards match this filter.'),
    ).toBeInTheDocument()
  })
})

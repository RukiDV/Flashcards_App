import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CardForm from './CardForm'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CardForm', () => {
  it('shows the error message when the API answers 400', async () => {
    // No backend in tests: fake fetch answering 400 with the backend's error shape
    const fakeFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Question is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fakeFetch)
    const onCreated = vi.fn()
    const user = userEvent.setup()

    render(<CardForm onCreated={onCreated} />)

    // Act like a user: fill in only the answer and submit
    await user.type(screen.getByLabelText('Answer'), 'An answer')
    await user.click(screen.getByRole('button', { name: 'Add card' }))

    // The message from the API is shown in the form
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Question is required',
    )
    // And the card was not reported as created
    expect(onCreated).not.toHaveBeenCalled()
  })
})

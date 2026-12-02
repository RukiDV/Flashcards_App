export type User = {
  id: string
  name: string
  image: string | null
}

// The Card type as the frontend uses it. The backend has its own copy on purpose.
export type Card = {
  id: string
  question: string
  answer: string
  topic: string
  known: boolean
}

// What the form sends when creating a card
export type NewCard = {
  question: string
  answer: string
  topic: string
}

// What an update sends: the same fields as a new card, plus known.
// PUT replaces the whole card, so all four fields are always sent.
export type CardUpdate = NewCard & { known: boolean }

// Reads the { error: "message" } the backend sends on failure.
// Falls back to a generic message if the body is not what we expect.
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json()
    if (typeof body.error === 'string') {
      return body.error
    }
  } catch {
    // body was not JSON, use the fallback below
  }
  return `Request failed with status ${response.status}`
}

// Which cards the list shows
export type KnownFilter = 'all' | 'notKnown' | 'known'

// The address to load for a filter: the filtering is done by the backend.
// This address is also the key under which SWR remembers the answer.
export function cardsUrl(filter: KnownFilter): string {
  if (filter === 'known') return '/api/cards?known=true'
  if (filter === 'notKnown') return '/api/cards?known=false'
  return '/api/cards'
}

// True for the address of any card list (with or without a filter).
// Used to tell SWR "reload all card lists".
export function isCardsKey(key: unknown): boolean {
  return typeof key === 'string' && key.startsWith('/api/cards')
}

// Loads the cards of the logged-in user. SWR passes its key (the address) in.
export async function fetchCards(url = '/api/cards'): Promise<Card[]> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }
  return response.json()
}

// Creates a card. If the backend answers 400, the error carries its message,
// so the form can show it to the user.
export async function createCard(card: NewCard): Promise<Card> {
  const response = await fetch('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(card),
  })
  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }
  return response.json()
}

// Replaces all fields of one card. Throws with the backend's message on failure.
export async function updateCard(id: string, card: CardUpdate): Promise<Card> {
  const response = await fetch(`/api/cards/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(card),
  })
  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }
  return response.json()
}

// Deletes one card. The backend answers 204 without a body on success,
// so there is nothing to parse here.
export async function deleteCard(id: string): Promise<void> {
  const response = await fetch(`/api/cards/${id}`, { method: 'DELETE' })
  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }
}

// Asks the backend who is logged in.
// Returns the user, or null if nobody is logged in (401).
// Throws if the backend cannot be reached or answers with another error.
export async function fetchMe(): Promise<User | null> {
  const response = await fetch('/api/me')

  if (response.status === 401) {
    return null
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return response.json()
}

// Asks Better Auth for the GitHub login URL, then sends the browser there.
export async function signInWithGitHub(): Promise<void> {
  const response = await fetch('/api/auth/sign-in/social', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'github', callbackURL: '/' }),
  })
  if (!response.ok) {
    throw new Error('Could not start the GitHub login')
  }
  const { url } = await response.json()
  window.location.href = url
}

// Ends the session. Better Auth clears the session cookie.
export async function signOut(): Promise<void> {
  const response = await fetch('/api/auth/sign-out', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })
  if (!response.ok) {
    throw new Error('Could not log out')
  }
}

export type User = {
  id: string
  name: string
  image: string | null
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

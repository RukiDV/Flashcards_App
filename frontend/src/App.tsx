import useSWR from 'swr'
import { fetchMe, signInWithGitHub, signOut } from './api'
import Cards from './Cards'

function App() {
  // SWR calls fetchMe and gives us data, error and a way to reload.
  // "/api/me" is the cache key; the fetcher is the function that loads it.
  const { data: user, error, isLoading, mutate } = useSWR('/api/me', fetchMe)

  async function handleLogout() {
    await signOut()
    // Reload /api/me so the page notices we are logged out
    await mutate()
  }

  return (
    <main>
      <h1>Flashcards</h1>

      {isLoading && <p>Loading...</p>}

      {/* Backend unreachable: do NOT show the login button, we don't know the state */}
      {error && <p role="alert">Cannot reach the server. Please try again later.</p>}

      {/* Backend answered "not logged in" (user is null) */}
      {!isLoading && !error && user === null && (
        <button onClick={signInWithGitHub}>Log in with GitHub</button>
      )}

      {user && (
        <div>
          {/* image can be null if the GitHub account has no avatar */}
          {user.image && (
            <img
              src={user.image}
              alt={`Profile picture of ${user.name}`}
              width={48}
              height={48}
              style={{ borderRadius: '50%' }}
            />
          )}
          <p>Logged in as {user.name}</p>
          <button onClick={handleLogout}>Log out</button>
          <Cards />
        </div>
      )}
    </main>
  )
}

export default App

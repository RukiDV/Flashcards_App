import { Navigate, NavLink, Route, Routes } from 'react-router'
import useSWR from 'swr'
import { fetchMe, signInWithGitHub, signOut } from './api'
import Cards from './Cards'
import { GitHubIcon } from './Icons'
import { Wordmark } from './Logo'
import Practice from './Practice'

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
    <main className="app">
      <header className="app-header">
        <h1>
          <Wordmark />
        </h1>

        {user && (
          <div className="user">
            {/* image can be null if the GitHub account has no avatar */}
            {user.image && (
              <img
                src={user.image}
                alt={`Profile picture of ${user.name}`}
                width={36}
                height={36}
              />
            )}
            <span className="user-name">{user.name}</span>
            <button className="secondary" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </header>

      {isLoading && <p className="muted">Loading...</p>}

      {/* Backend unreachable: do NOT show the login button, we don't know the state */}
      {error && (
        <p className="error" role="alert">
          Cannot reach the server. Please try again later.
        </p>
      )}

      {/* Backend answered "not logged in" (user is null) */}
      {!isLoading && !error && user === null && (
        <div className="panel login">
          <span className="login-emoji" aria-hidden="true">
            🃏
          </span>
          <h2>Learn with flashcards</h2>
          <p className="muted">
            Create your own cards, practice them by topic and keep track of what
            you already know.
          </p>
          <button className="github-button" onClick={signInWithGitHub}>
            <GitHubIcon />
            <span>Log in with GitHub</span>
          </button>
        </div>
      )}

      {user && (
        <>
          <nav className="nav">
            <NavLink to="/" end>
              Cards
            </NavLink>
            <NavLink to="/practice">Practice</NavLink>
          </nav>

          {/* Shows exactly one of these, depending on the URL */}
          <Routes>
            <Route path="/" element={<Cards userName={user.name} />} />
            <Route path="/practice" element={<Practice />} />
            {/* Any other address goes back to the start page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </>
      )}
    </main>
  )
}

export default App

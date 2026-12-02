import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { updateCard } from './api'
import type { Card } from './api'
import FlipCard from './FlipCard'

// The card turns for 0.6 seconds (see index.css). After half of that it is
// edge-on and nothing is visible, so that is the moment to swap the card.
const HALF_TURN_MS = 300

type PracticeSessionProps = {
  // The chosen topic ('' means cards without a topic)
  topic: string
  // Only the cards of this topic
  cards: Card[]
  // Reloads the cards from the server; resolves when the new list is there
  onChanged: () => Promise<unknown>
}

// Practicing the cards of one topic.
function PracticeSession({ topic, cards, onChanged }: PracticeSessionProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  // Position in the stack of cards that are not known yet
  const [index, setIndex] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Only cards that are not known yet are practiced
  const deck = cards.filter((card) => !card.known)
  // % wraps around: after the last card we start again at the first.
  // (An empty deck has no current card.)
  const current = deck.length > 0 ? deck[index % deck.length] : undefined

  // For the progress bar
  const knownCount = cards.length - deck.length
  const percent =
    cards.length === 0 ? 0 : Math.round((knownCount / cards.length) * 100)

  // Right arrow: the card is known. Save it; it then leaves the stack.
  async function handleKnown() {
    if (!current || !isFlipped || isSaving) return

    setError(null)
    setIsSaving(true)
    try {
      // PUT replaces the whole card: send the current text with known: true
      await updateCard(current.id, {
        question: current.question,
        answer: current.answer,
        topic: current.topic,
        known: true,
      })
      // Turn the card back first, and swap the card while it is edge-on.
      // Otherwise the answer of the next card would flash for a moment.
      setIsFlipped(false)
      await new Promise((resolve) => setTimeout(resolve, HALF_TURN_MS))
      // Reload the cards; the known card disappears from the deck
      await onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSaving(false)
    }
  }

  // Left arrow: not known yet. Nothing is saved; go on to the next card.
  function handleNotYet() {
    if (!current || !isFlipped || isSaving) return

    setIsFlipped(false)
    // Swap the card while it is edge-on, so the next answer does not flash
    setTimeout(() => setIndex((previous) => previous + 1), HALF_TURN_MS)
  }

  // Keyboard: arrow keys do the same as the two buttons.
  // No dependency list, so the listener is renewed on every render and
  // always sees the current state.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') handleKnown()
      if (event.key === 'ArrowLeft') handleNotYet()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  return (
    <section className="practice-session">
      <Link to="/practice">Back to all topics</Link>
      <h2>{topic || 'No topic'}</h2>

      {current ? (
        <>
          <div
            className="progress"
            role="progressbar"
            aria-label="Cards known"
            aria-valuemin={0}
            aria-valuemax={cards.length}
            aria-valuenow={knownCount}
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <p className="muted progress-label">
            {knownCount} of {cards.length} cards known
          </p>

          <FlipCard
            question={current.question}
            answer={current.answer}
            isFlipped={isFlipped}
            onFlip={() => setIsFlipped(!isFlipped)}
          />

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <div className="practice-actions">
            <button
              className="btn-warn"
              onClick={handleNotYet}
              disabled={!isFlipped || isSaving}
            >
              <span aria-hidden="true">←</span>
              <span>Not yet</span>
            </button>
            <button
              className="btn-success"
              onClick={handleKnown}
              disabled={!isFlipped || isSaving}
            >
              <span>I knew it</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <p className="muted practice-hint">
            {isFlipped
              ? 'Did you know it? Use the buttons or the arrow keys.'
              : 'Click the card to see the answer.'}
          </p>
        </>
      ) : (
        <div className="panel practice-done">
          <h3>
            <span aria-hidden="true">🎉</span> All done!
          </h3>
          <p className="muted">You know all {cards.length} cards of this topic.</p>
          <Link className="button-link" to="/practice">
            Back to topics
          </Link>
        </div>
      )}
    </section>
  )
}

export default PracticeSession

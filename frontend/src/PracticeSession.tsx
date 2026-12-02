import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { updateCard } from './api'
import type { Card } from './api'
import FlipCard from './FlipCard'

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
      setIsFlipped(false)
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
    setIndex(index + 1)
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
    <section>
      <Link to="/practice">Back to all topics</Link>
      <h2>{topic || 'No topic'}</h2>

      {current ? (
        <>
          <p className="muted">{deck.length} cards to learn</p>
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
              className="secondary"
              onClick={handleNotYet}
              disabled={!isFlipped || isSaving}
            >
              <span aria-hidden="true">←</span>
              <span>Not yet</span>
            </button>
            <button onClick={handleKnown} disabled={!isFlipped || isSaving}>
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
        <p className="panel">You know all cards of this topic!</p>
      )}
    </section>
  )
}

export default PracticeSession

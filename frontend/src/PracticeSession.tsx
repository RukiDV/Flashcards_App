import { useState } from 'react'
import { Link } from 'react-router'
import type { Card } from './api'
import FlipCard from './FlipCard'

type PracticeSessionProps = {
  // The chosen topic ('' means cards without a topic)
  topic: string
  // Only the cards of this topic
  cards: Card[]
}

// Practicing the cards of one topic.
function PracticeSession({ topic, cards }: PracticeSessionProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  // Only cards that are not known yet are practiced
  const deck = cards.filter((card) => !card.known)
  // For now we always show the first card of the stack
  const current = deck[0]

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
          <p className="muted practice-hint">
            {isFlipped ? 'Click the card to turn it back' : 'Click the card to see the answer'}
          </p>
        </>
      ) : (
        <p className="panel">You know all cards of this topic!</p>
      )}
    </section>
  )
}

export default PracticeSession

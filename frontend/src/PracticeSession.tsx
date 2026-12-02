import { Link } from 'react-router'
import type { Card } from './api'

type PracticeSessionProps = {
  // The chosen topic ('' means cards without a topic)
  topic: string
  // Only the cards of this topic
  cards: Card[]
}

// Practicing the cards of one topic. For now only a placeholder.
function PracticeSession({ topic, cards }: PracticeSessionProps) {
  const toLearn = cards.filter((card) => !card.known)

  return (
    <section>
      <Link to="/practice">Back to all topics</Link>
      <h2>{topic || 'No topic'}</h2>
      <p className="muted">
        {toLearn.length} cards to learn. The practice cards come in the next step.
      </p>
    </section>
  )
}

export default PracticeSession

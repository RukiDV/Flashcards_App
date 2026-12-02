type FlipCardProps = {
  question: string
  answer: string
  // true = the answer side is shown
  isFlipped: boolean
  // Called when the user clicks the card
  onFlip: () => void
}

// A card with two faces. Clicking it turns it around (the turn is done by CSS).
function FlipCard({ question, answer, isFlipped, onFlip }: FlipCardProps) {
  return (
    // A real <button>, so the card also works with the keyboard (Tab, Enter, Space)
    <button
      type="button"
      className={isFlipped ? 'flip-card flipped' : 'flip-card'}
      onClick={onFlip}
    >
      <span className="flip-card-inner">
        {/* aria-hidden hides the side that is turned away from screen readers */}
        <span className="flip-face flip-front" aria-hidden={isFlipped}>
          <span className="flip-label">Question</span>
          <span className="flip-text">{question}</span>
        </span>
        <span className="flip-face flip-back" aria-hidden={!isFlipped}>
          <span className="flip-label">Answer</span>
          <span className="flip-text">{answer}</span>
        </span>
      </span>
    </button>
  )
}

export default FlipCard

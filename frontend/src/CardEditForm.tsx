import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { updateCard } from './api'
import type { Card } from './api'

type CardEditFormProps = {
  card: Card
  // Called after the card was saved
  onSaved: () => void
  // Called when the user gives up editing
  onCancel: () => void
}

function CardEditForm({ card, onSaved, onCancel }: CardEditFormProps) {
  // Start with the current values of the card; the user changes them
  const [question, setQuestion] = useState(card.question)
  const [answer, setAnswer] = useState(card.answer)
  const [topic, setTopic] = useState(card.topic)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      // known is not edited here, so we send the current value back unchanged
      await updateCard(card.id, { question, answer, topic, known: card.known })
      onSaved()
    } catch (err) {
      // e.g. "Question is required"; the form stays open with what was typed
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="edit-form" onSubmit={handleSubmit}>
      <label>
        <span>Question</span>
        <input value={question} onChange={(e) => setQuestion(e.target.value)} />
      </label>

      <label>
        <span>Answer</span>
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
      </label>

      <label>
        <span>Topic</span>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="edit-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
        <button
          type="button"
          className="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default CardEditForm

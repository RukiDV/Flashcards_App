import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { createCard } from './api'

type CardFormProps = {
  // Called after a card was created, so the parent can reload the list
  onCreated: () => void
}

function CardForm({ onCreated }: CardFormProps) {
  // One piece of state per input. The inputs are "controlled":
  // React always knows their current value.
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [topic, setTopic] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Stop the browser from reloading the page, which is what a form does by default
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await createCard({ question, answer, topic })
      // Success: empty the form and tell the parent to reload the list
      setQuestion('')
      setAnswer('')
      setTopic('')
      onCreated()
    } catch (err) {
      // The message comes from the backend, e.g. "Question is required"
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="card-form" onSubmit={handleSubmit}>
      <h2>Add a card</h2>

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

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Adding...' : 'Add card'}
      </button>
    </form>
  )
}

export default CardForm

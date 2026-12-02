import { useState } from 'react'
import { deleteCard, updateCard } from './api'
import type { Card } from './api'
import CardEditForm from './CardEditForm'
import { EditIcon, TrashIcon } from './Icons'

type CardItemProps = {
  card: Card
  // Called after the card was changed, so the parent can reload the list
  onChanged: () => void
}

// One card in the list. It is either showing the card or editing it.
function CardItem({ card, onChanged }: CardItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleKnownChange() {
    setError(null)
    try {
      // PUT replaces the whole card: send the current text with the flipped known
      await updateCard(card.id, {
        question: card.question,
        answer: card.answer,
        topic: card.topic,
        known: !card.known,
      })
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  async function handleDelete() {
    // Deleting cannot be undone, so ask first. Cancel means: do nothing.
    if (!window.confirm('Delete this card?')) {
      return
    }

    setError(null)
    try {
      await deleteCard(card.id)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  function handleSaved() {
    setIsEditing(false)
    onChanged()
  }

  if (isEditing) {
    return (
      <li className="card">
        <CardEditForm
          card={card}
          onSaved={handleSaved}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    )
  }

  return (
    <li className={card.known ? 'card known' : 'card'}>
      <p className="card-question">{card.question}</p>
      <p className="card-answer">{card.answer}</p>

      <div className="card-footer">
        {card.topic ? <span className="topic">{card.topic}</span> : <span />}

        <div className="card-actions">
          <label className="known-label">
            <input
              type="checkbox"
              checked={card.known}
              onChange={handleKnownChange}
            />
            <span>Known</span>
          </label>
          {/* Icon-only buttons need a label for screen readers (aria-label) */}
          <button
            className="secondary icon-button"
            onClick={() => setIsEditing(true)}
            aria-label="Edit card"
            title="Edit card"
          >
            <EditIcon />
          </button>
          <button
            className="secondary danger icon-button"
            onClick={handleDelete}
            aria-label="Delete card"
            title="Delete card"
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </li>
  )
}

export default CardItem

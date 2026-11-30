import useSWR from 'swr'
import { fetchCards } from './api'
import CardForm from './CardForm'

// Only rendered for a logged-in user, so it can safely load the cards.
function Cards() {
  const { data: cards, error, isLoading, mutate } = useSWR('/api/cards', fetchCards)

  // Decide what to show in the list area. Only one of these applies at a time.
  let content
  if (isLoading) {
    content = <p className="muted">Loading cards...</p>
  } else if (error) {
    content = (
      <div className="error" role="alert">
        <p>Could not load your cards. Is the server running?</p>
        <button onClick={() => mutate()}>Try again</button>
      </div>
    )
  } else if (cards?.length === 0) {
    content = (
      <p className="muted">You have no cards yet. Add your first card above.</p>
    )
  } else {
    content = (
      <ul className="card-list">
        {cards?.map((card) => (
          <li className="card" key={card.id}>
            <p className="card-question">{card.question}</p>
            <p className="card-answer">{card.answer}</p>
            {card.topic && <span className="topic">{card.topic}</span>}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section>
      {/* After a card is created, reload the list from the server */}
      <CardForm onCreated={() => mutate()} />

      <h2>My cards</h2>
      {content}
    </section>
  )
}

export default Cards

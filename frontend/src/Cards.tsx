import useSWR from 'swr'
import { fetchCards } from './api'
import CardForm from './CardForm'

// Only rendered for a logged-in user, so it can safely load the cards.
function Cards() {
  const { data: cards, mutate } = useSWR('/api/cards', fetchCards)

  return (
    <section>
      {/* After a card is created, reload the list from the server */}
      <CardForm onCreated={() => mutate()} />

      <h2>My cards</h2>
      <ul>
        {cards?.map((card) => (
          <li key={card.id}>
            <strong>{card.question}</strong> {card.answer}
            {card.topic && <em> ({card.topic})</em>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Cards

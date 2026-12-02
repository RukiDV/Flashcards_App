import { useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { cardsUrl, fetchCards, isCardsKey } from './api'
import type { KnownFilter } from './api'
import CardForm from './CardForm'
import CardItem from './CardItem'

const FILTERS: { value: KnownFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'notKnown', label: 'Not known' },
  { value: 'known', label: 'Known' },
]

// Only rendered for a logged-in user, so it can safely load the cards.
function Cards() {
  const [filter, setFilter] = useState<KnownFilter>('all')

  // The address (with the filter) is the key: every filter has its own
  // remembered list. keepPreviousData shows the old list until the new one
  // has arrived, so the page does not flash "Loading..." on every click.
  const { data: cards, error, isLoading, mutate } = useSWR(
    cardsUrl(filter),
    fetchCards,
    { keepPreviousData: true },
  )

  // After a change, reload ALL card lists (every filter, and the practice page),
  // not only the one that is shown.
  const { mutate: mutateGlobal } = useSWRConfig()
  function reloadAllLists() {
    return mutateGlobal(isCardsKey)
  }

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
      <p className="muted">
        {filter === 'all'
          ? 'You have no cards yet. Add your first card above.'
          : 'No cards match this filter.'}
      </p>
    )
  } else {
    content = (
      <ul className="card-list">
        {cards?.map((card) => (
          <CardItem key={card.id} card={card} onChanged={reloadAllLists} />
        ))}
      </ul>
    )
  }

  return (
    <section>
      {/* After a card is created, reload the lists from the server */}
      <CardForm onCreated={reloadAllLists} />

      <div className="list-header">
        <h2>My cards</h2>

        <div className="filter-bar" role="group" aria-label="Filter cards">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              // aria-pressed tells screen readers which button is switched on
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {content}
    </section>
  )
}

export default Cards

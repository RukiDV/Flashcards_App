import { useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { cardsUrl, fetchCards, isCardsKey } from './api'
import type { KnownFilter } from './api'
import CardForm from './CardForm'
import CardItem from './CardItem'
import { PlusIcon } from './Icons'

const FILTERS: { value: KnownFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'notKnown', label: 'Not known' },
  { value: 'known', label: 'Known' },
]

// "1 card", "2 cards"
function count(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

type CardsProps = {
  // For the greeting
  userName: string
}

// Only rendered for a logged-in user, so it can safely load the cards.
function Cards({ userName }: CardsProps) {
  const [filter, setFilter] = useState<KnownFilter>('all')
  const [isFormOpen, setIsFormOpen] = useState(false)

  // The address (with the filter) is the key: every filter has its own
  // remembered list. keepPreviousData shows the old list until the new one
  // has arrived, so the page does not flash "Loading..." on every click.
  const { data: cards, error, isLoading, mutate } = useSWR(
    cardsUrl(filter),
    fetchCards,
    { keepPreviousData: true },
  )

  // The numbers at the top always count ALL cards, whatever the filter shows.
  // If the filter is "All", this is the same key, so SWR does only one request.
  const { data: allCards } = useSWR(cardsUrl('all'), fetchCards)

  // After a change, reload ALL card lists (every filter, and the practice page),
  // not only the one that is shown.
  const { mutate: mutateGlobal } = useSWRConfig()
  function reloadAllLists() {
    return mutateGlobal(isCardsKey)
  }

  async function handleCreated() {
    await reloadAllLists()
    // The card is saved: close the form again
    setIsFormOpen(false)
  }

  const firstName = userName.split(' ')[0] || 'there'
  const knownCount = allCards?.filter((card) => card.known).length ?? 0
  const topicCount = new Set(
    allCards?.map((card) => card.topic).filter((topic) => topic !== ''),
  ).size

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
    content =
      filter === 'all' ? (
        <div className="panel empty-state">
          <span className="empty-emoji" aria-hidden="true">
            ✨
          </span>
          <h3>No cards yet</h3>
          <p className="muted">Create your first card and start learning.</p>
          <button onClick={() => setIsFormOpen(true)}>
            Add your first card
          </button>
        </div>
      ) : (
        <p className="muted">No cards match this filter.</p>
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
      <div className="hero">
        <div>
          <h2 className="greeting">Hi {firstName}!</h2>
          {allCards && (
            <ul className="stats">
              <li className="stat">{count(allCards.length, 'card')}</li>
              <li className="stat">{knownCount} known</li>
              <li className="stat">{count(topicCount, 'topic')}</li>
            </ul>
          )}
        </div>

        <button
          className="new-card-button"
          aria-expanded={isFormOpen}
          onClick={() => setIsFormOpen(!isFormOpen)}
        >
          <PlusIcon />
          <span>{isFormOpen ? 'Close' : 'New card'}</span>
        </button>
      </div>

      {/* The form only exists while it is open */}
      {isFormOpen && <CardForm onCreated={handleCreated} />}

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

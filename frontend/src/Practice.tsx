import { Link, useSearchParams } from 'react-router'
import useSWR from 'swr'
import { fetchCards } from './api'
import PracticeSession from './PracticeSession'
import { summarizeTopics } from './topics'

// Practice page: first choose a topic, then practice its cards.
// The chosen topic is in the address: /practice?topic=web
function Practice() {
  // Same key as in Cards.tsx, so SWR shares the loaded cards between both pages
  const { data: cards, error, isLoading, mutate } = useSWR('/api/cards', fetchCards)
  const [searchParams] = useSearchParams()

  // null = no topic chosen yet. An empty string ("?topic=") is a real choice:
  // the cards without a topic.
  const selectedTopic = searchParams.get('topic')

  if (isLoading) {
    return <p className="muted">Loading cards...</p>
  }

  if (error || !cards) {
    return (
      <div className="error" role="alert">
        <p>Could not load your cards. Is the server running?</p>
        <button onClick={() => mutate()}>Try again</button>
      </div>
    )
  }

  if (selectedTopic !== null) {
    return (
      <PracticeSession
        topic={selectedTopic}
        cards={cards.filter((card) => card.topic === selectedTopic)}
        onChanged={() => mutate()}
      />
    )
  }

  const topics = summarizeTopics(cards)

  if (topics.length === 0) {
    return (
      <p className="muted">
        You have no cards yet. <Link to="/">Add your first card</Link> to start
        practicing.
      </p>
    )
  }

  return (
    <section>
      <h2>Choose a topic</h2>
      <ul className="topic-list">
        {topics.map(({ topic, total, toLearn }) => (
          <li key={topic}>
            {/* URLSearchParams takes care of special characters in the topic */}
            <Link
              className="card topic-link"
              to={`/practice?${new URLSearchParams({ topic })}`}
            >
              <span>{topic || 'No topic'}</span>
              <span className="muted">
                {toLearn} to learn, {total} in total
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Practice

import type { CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router'
import useSWR from 'swr'
import { fetchCards } from './api'
import PracticeSession from './PracticeSession'
import { summarizeTopics, topicHue } from './topics'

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
      <ul className="topic-grid">
        {topics.map(({ topic, total, toLearn }) => {
          const knownCount = total - toLearn
          const percent = Math.round((knownCount / total) * 100)
          // [...topic][0] is the first character (also works for emoji)
          const letter = ([...topic][0] ?? '•').toUpperCase()

          return (
            <li key={topic}>
              {/* URLSearchParams takes care of special characters in the topic */}
              <Link
                className={topic === '' ? 'topic-tile neutral' : 'topic-tile'}
                to={`/practice?${new URLSearchParams({ topic })}`}
                // The color of the tile comes from the name; CSS reads --tile-hue
                style={{ '--tile-hue': topicHue(topic) } as CSSProperties}
              >
                <span className="topic-badge" aria-hidden="true">
                  {letter}
                </span>
                <span className="topic-name">{topic || 'No topic'}</span>
                <span className="muted topic-stats">
                  {toLearn === 0 ? 'All known' : `${toLearn} to learn`} · {total}{' '}
                  {total === 1 ? 'card' : 'cards'}
                </span>
                {/* The text above already says it, so screen readers skip the bar */}
                <span className="progress progress-small" aria-hidden="true">
                  <span className="progress-fill" style={{ width: `${percent}%` }} />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Practice

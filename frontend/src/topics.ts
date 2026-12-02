import type { Card } from './api'

export type TopicSummary = {
  // The topic text. An empty string means "cards without a topic".
  topic: string
  total: number
  // Cards of this topic that are not known yet
  toLearn: number
}

// Groups the cards by topic and counts them.
// Topics are sorted alphabetically; the empty topic comes last.
export function summarizeTopics(cards: Card[]): TopicSummary[] {
  const byTopic = new Map<string, TopicSummary>()

  for (const card of cards) {
    const summary = byTopic.get(card.topic) ?? {
      topic: card.topic,
      total: 0,
      toLearn: 0,
    }
    summary.total += 1
    if (!card.known) {
      summary.toLearn += 1
    }
    byTopic.set(card.topic, summary)
  }

  return [...byTopic.values()].sort((a, b) => {
    if (a.topic === '') return 1
    if (b.topic === '') return -1
    return a.topic.localeCompare(b.topic)
  })
}

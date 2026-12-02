import { describe, expect, it } from 'vitest'
import type { Card } from './api'
import { summarizeTopics, topicHue } from './topics'

describe('topicHue', () => {
  it('always gives the same color for the same topic', () => {
    expect(topicHue('web')).toBe(topicHue('web'))
  })

  it('gives a color on the color wheel (0 to 359)', () => {
    for (const topic of ['', 'web', 'css', 'Web & CSS', 'a very long topic name']) {
      expect(topicHue(topic)).toBeGreaterThanOrEqual(0)
      expect(topicHue(topic)).toBeLessThan(360)
    }
  })

  it('gives different colors to different topics', () => {
    expect(topicHue('web')).not.toBe(topicHue('css'))
  })
})

function card(id: string, topic: string, known: boolean): Card {
  return { id, question: 'Q', answer: 'A', topic, known }
}

describe('summarizeTopics', () => {
  it('counts cards per topic and how many are still to learn', () => {
    const cards = [
      card('1', 'web', false),
      card('2', 'web', true),
      card('3', 'css', false),
      card('4', '', false),
    ]

    expect(summarizeTopics(cards)).toEqual([
      { topic: 'css', total: 1, toLearn: 1 },
      { topic: 'web', total: 2, toLearn: 1 },
      // cards without a topic come last
      { topic: '', total: 1, toLearn: 1 },
    ])
  })

  it('returns an empty list when there are no cards', () => {
    expect(summarizeTopics([])).toEqual([])
  })
})

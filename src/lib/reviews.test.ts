import { describe, expect, it } from 'vitest'
import { demoReviews } from '../data/demo'
import { apiProduct } from '../test/factories'
import {
  emptyFilters,
  filterReviews,
  formatCount,
  formatReviewDate,
  fromApiReview,
  getDisplayReviews,
  getPageItems,
  summarizeReviews,
  type ReviewItem,
} from './reviews'

const review = (overrides: Partial<ReviewItem>): ReviewItem => ({
  id: Math.random().toString(36),
  rating: 5,
  title: 'Great',
  author: 'A',
  createdAt: '2020-07-02T15:29:00',
  likes: 0,
  topics: [],
  hasMedia: false,
  ...overrides,
})

describe('getDisplayReviews', () => {
  it('falls back to the labelled demo set when the API returns none', () => {
    expect(getDisplayReviews(apiProduct)).toEqual({ reviews: demoReviews, isDemo: true })
  })

  it('uses API reviews when present', () => {
    const product = {
      ...apiProduct,
      reviews: [
        { id: 'x', rating: 4, comment: 'Nice\nFits well', name: 'Sara', created_at: '2026-01-01' },
      ],
    }
    const { reviews, isDemo } = getDisplayReviews(product)
    expect(isDemo).toBe(false)
    expect(reviews[0]).toMatchObject({
      title: 'Nice',
      body: 'Fits well',
      author: 'Sara',
      rating: 4,
    })
  })
})

describe('fromApiReview', () => {
  it('fills a title and author when the API omits them', () => {
    expect(fromApiReview({ id: '1', rating: 3, created_at: '' })).toMatchObject({
      title: 'Rated 3 out of 5',
      author: 'Verified buyer',
    })
  })
})

describe('summarizeReviews', () => {
  it('computes the average and per-star distribution', () => {
    const summary = summarizeReviews([
      review({ rating: 5 }),
      review({ rating: 4 }),
      review({ rating: 5 }),
    ])
    expect(summary.total).toBe(3)
    expect(summary.average).toBeCloseTo(4.667, 2)
    expect(summary.distribution).toEqual([2, 1, 0, 0, 0])
  })

  it('handles no reviews', () => {
    expect(summarizeReviews([])).toEqual({ average: 0, total: 0, distribution: [0, 0, 0, 0, 0] })
  })
})

describe('filterReviews', () => {
  const list = [
    review({ id: 'a', rating: 5, body: 'text', topics: ['Shipment'] }),
    review({ id: 'b', rating: 4 }),
    review({ id: 'c', rating: 3, hasMedia: true, topics: ['Product Price'] }),
  ]
  const ids = (items: ReviewItem[]) => items.map((r) => r.id)

  it('returns everything with no filters', () => {
    expect(ids(filterReviews(list, emptyFilters))).toEqual(['a', 'b', 'c'])
  })

  it('filters by tab, rating and topic, combined', () => {
    expect(ids(filterReviews(list, { ...emptyFilters, tab: 'description' }))).toEqual(['a'])
    expect(ids(filterReviews(list, { ...emptyFilters, tab: 'media' }))).toEqual(['c'])
    expect(ids(filterReviews(list, { ...emptyFilters, ratings: [4, 3] }))).toEqual(['b', 'c'])
    expect(ids(filterReviews(list, { ...emptyFilters, topics: ['Shipment'] }))).toEqual(['a'])
    expect(
      ids(filterReviews(list, { tab: 'all', ratings: [5], topics: ['Product Price'] })),
    ).toEqual([])
  })
})

describe('getPageItems', () => {
  it('lists every page when there are few', () => {
    expect(getPageItems(1, 3)).toEqual([1, 2, 3])
  })

  it('collapses distant pages like the design (1 2 … 19)', () => {
    expect(getPageItems(1, 19)).toEqual([1, 2, '…', 19])
    expect(getPageItems(10, 19)).toEqual([1, '…', 9, 10, 11, '…', 19])
  })
})

describe('formatting', () => {
  it('formats dates like the design', () => {
    expect(formatReviewDate('2020-07-02T15:29:00')).toBe('July 2, 2020 03:29 PM')
  })

  it('abbreviates large counts', () => {
    expect(formatCount(9)).toBe('9')
    expect(formatCount(1250)).toBe('1.25k')
    expect(formatCount(12_000)).toBe('12k')
  })
})

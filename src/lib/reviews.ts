import { demoReviews } from '../data/demo'
import type { Product, Review } from '../types/product'

export interface ReviewItem {
  id: string
  rating: number
  title: string
  body?: string
  author: string
  createdAt: string
  likes: number
  topics: string[]
  hasMedia: boolean
}

export const REVIEW_TOPICS = [
  'Product Quality',
  'Seller Services',
  'Product Price',
  'Shipment',
  'Match with Description',
] as const

export type ReviewTab = 'all' | 'media' | 'description'

export interface ReviewFilters {
  tab: ReviewTab
  ratings: number[]
  topics: string[]
}

export const emptyFilters: ReviewFilters = { tab: 'all', ratings: [], topics: [] }

export function fromApiReview(review: Review): ReviewItem {
  const [firstLine, ...rest] = (review.comment ?? '').split('\n')
  return {
    id: review.id,
    rating: review.rating,
    title: firstLine?.trim() || `Rated ${review.rating} out of 5`,
    body: rest.join('\n').trim() || undefined,
    author: review.name?.trim() || 'Verified buyer',
    createdAt: review.created_at,
    likes: 0,
    topics: [],
    hasMedia: false,
  }
}

export function getDisplayReviews(product: Product): { reviews: ReviewItem[]; isDemo: boolean } {
  const apiReviews = product.reviews ?? []
  return apiReviews.length > 0
    ? { reviews: apiReviews.map(fromApiReview), isDemo: false }
    : { reviews: demoReviews, isDemo: true }
}

export interface ReviewSummary {
  average: number
  total: number
  /** Five counts: index 0 = 5 stars ... index 4 = 1 star. */
  distribution: number[]
}

export function summarizeReviews(reviews: ReviewItem[]): ReviewSummary {
  const distribution = [0, 0, 0, 0, 0]
  let sum = 0
  for (const review of reviews) {
    const index = 5 - Math.min(5, Math.max(1, Math.round(review.rating)))
    distribution[index] = (distribution[index] ?? 0) + 1
    sum += review.rating
  }
  return { average: reviews.length ? sum / reviews.length : 0, total: reviews.length, distribution }
}

export function filterReviews(reviews: ReviewItem[], filters: ReviewFilters): ReviewItem[] {
  return reviews.filter(
    (r) =>
      (filters.tab !== 'media' || r.hasMedia) &&
      (filters.tab !== 'description' || Boolean(r.body)) &&
      (filters.ratings.length === 0 || filters.ratings.includes(Math.round(r.rating))) &&
      (filters.topics.length === 0 || r.topics.some((t) => filters.topics.includes(t))),
  )
}

export function getPageItems(current: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const pages = new Set([1, totalPages, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const items: (number | '…')[] = []
  sorted.forEach((page, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && page - prev > 1) items.push('…')
    items.push(page)
  })
  return items
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatReviewDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  // ICU versions differ: "July 2, 2020 at 03:29 PM" vs "July 2, 2020, 03:29 PM".
  return dateFormat
    .format(date)
    .replace(' at ', ' ')
    .replace(/(\d{4}),/, '$1')
}

export function formatCount(value: number): string {
  return value >= 1000
    ? `${Number((value / 1000).toFixed(value >= 10_000 ? 0 : 2))}k`
    : String(value)
}

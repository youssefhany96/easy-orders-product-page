import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { demoReviews } from '../../data/demo'
import { ReviewsSection } from './ReviewsSection'

const reviewList = () => screen.getAllByRole('article')

describe('ReviewsSection', () => {
  it('summarizes, paginates and labels demo data', async () => {
    render(<ReviewsSection reviews={demoReviews} isDemo />)

    expect(screen.getByText(/Sample reviews/)).toBeInTheDocument()
    expect(screen.getByText(`from ${demoReviews.length} reviews`)).toBeInTheDocument()
    expect(reviewList()).toHaveLength(4)

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
  })

  it('filters by rating and resets to page 1', async () => {
    render(<ReviewsSection reviews={demoReviews} isDemo={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))

    const filters = screen.getByRole('complementary', { name: 'Review filters' })
    await userEvent.click(within(filters).getByRole('checkbox', { name: '3 stars' }))

    expect(reviewList()).toHaveLength(1)
    expect(reviewList()[0]).toHaveTextContent('Runs slightly narrow.')
    expect(screen.queryByRole('navigation', { name: 'Review pages' })).not.toBeInTheDocument()
  })

  it('shows an empty state for a tab without matches', async () => {
    render(<ReviewsSection reviews={demoReviews} isDemo={false} />)
    await userEvent.click(screen.getByRole('tab', { name: 'With Photo & Video' }))
    expect(screen.getByText('No reviews match these filters.')).toBeInTheDocument()
  })

  it('toggles a helpful vote', async () => {
    render(<ReviewsSection reviews={demoReviews.slice(0, 1)} isDemo={false} />)
    const helpful = screen.getByRole('button', { name: 'Helpful (128)' })
    await userEvent.click(helpful)
    expect(screen.getByRole('button', { name: 'Helpful (129)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

import { useToastStore } from '../../store/ui'
import { useWishlistStore } from '../../store/wishlist'
import { HeartIcon, ShareIcon } from '../icons'
import { RailButton } from './RailButton'

export function ProductActions({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const isWishlisted = useWishlistStore((s) => s.productIds.includes(productId))
  const toggleWishlist = useWishlistStore((s) => s.toggle)
  const showToast = useToastStore((s) => s.show)

  const share = async () => {
    const data = { title: productName, url: window.location.href }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(data.url)
      showToast({ message: 'Link copied to clipboard.', tone: 'info' })
    } catch (error) {
      // Closing the native share sheet rejects with AbortError; that is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return
      showToast({ message: 'Could not share this product.', tone: 'error' })
    }
  }

  return (
    <>
      <RailButton onClick={share} aria-label="Share product">
        <ShareIcon />
      </RailButton>
      <RailButton
        onClick={() => {
          toggleWishlist(productId)
          showToast({
            message: isWishlisted ? 'Removed from your wishlist.' : 'Saved to your wishlist.',
            tone: 'info',
          })
        }}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={isWishlisted}
      >
        <HeartIcon filled={isWishlisted} />
      </RailButton>
    </>
  )
}

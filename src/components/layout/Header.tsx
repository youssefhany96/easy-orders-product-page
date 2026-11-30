import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { config } from '../../config'
import { useProduct } from '../../hooks/useProduct'
import { getUniqueCategories } from '../../lib/product'
import { selectItemCount, useCartStore } from '../../store/cart'
import { useCartDrawer } from '../../store/ui'
import { useWishlistStore } from '../../store/wishlist'
import { CartIcon, ChevronDownIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '../icons'
import { Container } from './Container'
import { Logo } from './Logo'

const preloadCartDrawer = () => void import('../cart/CartDrawer')

/** Decorative: the owning control's aria-label already states the count. */
function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span
      className="absolute -top-1 left-2.5 flex h-[13px] min-w-[13px] items-center justify-center rounded-full bg-ink px-[3px] text-[8px] leading-[9.8px] font-medium text-white"
      aria-hidden
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

function CartButton() {
  const count = useCartStore(selectItemCount)
  const open = useCartDrawer((s) => s.open)

  return (
    <button
      type="button"
      onClick={open}
      onPointerEnter={preloadCartDrawer}
      onFocus={preloadCartDrawer}
      className="relative flex size-5 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      data-testid="cart-button"
    >
      <CartIcon />
      <CountBadge count={count} />
    </button>
  )
}

function WishlistLink() {
  const count = useWishlistStore((s) => s.productIds.length)
  return (
    <a
      href="#wishlist"
      className="relative flex size-5 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      aria-label={`Wishlist, ${count} ${count === 1 ? 'item' : 'items'}`}
    >
      <HeartIcon />
      <CountBadge count={count} />
    </a>
  )
}

function CategoriesMenu() {
  const { data: product } = useProduct(config.storeSlug, config.productSlug)
  const categories = product ? getUniqueCategories(product) : []

  return (
    <Menu as="div" className="relative">
      <MenuButton className="flex items-center gap-1 rounded-sm text-base leading-[25.6px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
        Categories
        <ChevronDownIcon className="transition-transform duration-200 in-data-open:rotate-180" />
      </MenuButton>
      <MenuItems
        transition
        anchor={{ to: 'bottom start', gap: 12 }}
        className="z-40 min-w-48 rounded-lg border border-border bg-white p-1.5 shadow-lg transition duration-150 ease-out focus:outline-none data-closed:-translate-y-1 data-closed:opacity-0"
      >
        {categories.length === 0 ? (
          <div className="px-3 py-2 text-sm text-gray-muted">No categories</div>
        ) : (
          categories.map((category) => (
            <MenuItem key={category.id}>
              <a
                href={`#category-${category.slug}`}
                className="block rounded-md px-3 py-2 text-sm font-medium data-focus:bg-surface"
              >
                {category.name}
              </a>
            </MenuItem>
          ))
        )}
      </MenuItems>
    </Menu>
  )
}

const iconLink =
  'flex size-5 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink'

export function Header() {
  return (
    <header>
      <Container>
        <div className="flex items-center justify-between pt-[25px] pb-6 md:pt-[31px] md:pb-[31px]">
          <Logo />

          <nav aria-label="Primary" className="flex items-center gap-5 md:mr-[3px] md:gap-8">
            <a href="#search" className={iconLink} aria-label="Search">
              <SearchIcon />
            </a>
            <div className="hidden md:block">
              <CategoriesMenu />
            </div>
            <a
              href="#sign-in"
              className="hidden items-center gap-1 rounded-sm text-base leading-[25.6px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:flex"
            >
              <UserIcon />
              Sign in
            </a>
            <div className="hidden md:block">
              <WishlistLink />
            </div>
            <CartButton />
            <a href="#menu" className={`${iconLink} md:hidden`} aria-label="Menu">
              <MenuIcon />
            </a>
          </nav>
        </div>
        <div className="dashed-divider" />
      </Container>
    </header>
  )
}

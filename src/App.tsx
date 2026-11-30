import { lazy, Suspense, useEffect, useState } from 'react'
import { ProductPage } from './components/product/ProductPage'
import { AnnouncementBar } from './components/layout/AnnouncementBar'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { Toaster } from './components/ui/Toaster'
import { config } from './config'
import { useCartStore } from './store/cart'
import { syncAcrossTabs } from './store/syncAcrossTabs'
import { useCartDrawer } from './store/ui'
import { useWishlistStore } from './store/wishlist'

const CartDrawer = lazy(() => import('./components/cart/CartDrawer'))

/** Mounts the drawer only once it has been opened, then keeps it mounted for its close animation. */
function CartDrawerHost() {
  const isOpen = useCartDrawer((s) => s.isOpen)
  const [hasOpened, setHasOpened] = useState(isOpen)
  if (isOpen && !hasOpened) setHasOpened(true)

  return hasOpened ? (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  ) : null
}

export default function App() {
  useEffect(() => syncAcrossTabs(useCartStore, useWishlistStore), [])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main" className="flex-1">
        <ProductPage storeSlug={config.storeSlug} productSlug={config.productSlug} />
      </main>
      <Footer />
      <CartDrawerHost />
      <Toaster />
    </div>
  )
}

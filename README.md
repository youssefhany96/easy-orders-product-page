# EasyOrders — Product Detail Page

A responsive product detail page built from the
[Figma design](https://www.figma.com/design/b4iHFiwykhwvQ92LlSzTGU/Ecommerce--Product-Detail-Page--Community-?node-id=57-1305)
on top of the live EasyOrders product API. It has a persistent cart drawer, variant selection with
availability rules, and tests from store unit tests up to Playwright end-to-end flows.

**Live demo:** https://easy-orders-product-page-lac.vercel.app/

**Stack:** React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · Zustand + Immer ·
TanStack Query (React Query v5) · Headless UI · Vitest + Testing Library · Playwright

---

## Contents

1. [Setup](#setup)
2. [Scripts](#scripts)
3. [Project structure](#project-structure)
4. [Architecture](#architecture)
5. [State management](#state-management)
6. [API integration and data rules](#api-integration-and-data-rules)
7. [Components](#components)
8. [Design implementation](#design-implementation)
9. [Accessibility and performance](#accessibility-and-performance)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [Bonus features](#bonus-features)
13. [Known limitations](#known-limitations)

---

## Setup

**Requirements:** Node.js 22.12+ (Vitest 5 needs it; built and tested on Node 24) and pnpm 11
(pinned in `packageManager`; run `npm install -g pnpm` if you don't have it).

```bash
pnpm install
pnpm dev               # http://localhost:5173
```

### Environment configuration

No `.env` file is needed: every variable has a default that points at the task's product. To
override one, copy `.env.example` to `.env.local`:

| Variable            | Default                              | Purpose                                  |
| ------------------- | ------------------------------------ | ---------------------------------------- |
| `VITE_API_BASE_URL` | `https://api.easy-orders.net/api/v1` | API base URL                             |
| `VITE_STORE_SLUG`   | `clear-theme`                        | Store segment of the product URL         |
| `VITE_PRODUCT_SLUG` | `Sneakers12`                         | Product to render                        |
| `VITE_CURRENCY`     | `EGP`                                | ISO currency for prices (API sends none) |

### Why Vite instead of Create React App

The task's getting-started steps use `create-react-app` and `npx tailwindcss init -p`. Neither
works in 2026: CRA was deprecated in February 2025 and does not support React 19, and
Tailwind CSS v4 removed the `init` command, since configuration now lives in CSS. Vite is one of
the build tools the React docs recommend for a client-only app. Every other requested library is
used except `@tailwindcss/forms` and `@tailwindcss/typography`: the page has three form controls
(the quantity input, the review filter checkboxes and the footer's email field), each styled
directly, and the description's HTML gets a small `prose-description` utility in `index.css`.

## Scripts

| Command          | What it does                                                   |
| ---------------- | -------------------------------------------------------------- |
| `pnpm dev`       | Dev server with HMR                                            |
| `pnpm build`     | Type-check (`tsc -b`) then production build to `dist/`         |
| `pnpm preview`   | Serve the production build                                     |
| `pnpm typecheck` | TypeScript only                                                |
| `pnpm lint`      | [oxlint](https://oxc.rs) (React + TypeScript rules)            |
| `pnpm format`    | Prettier (with the Tailwind class-sorting plugin)              |
| `pnpm test`      | Unit, component and integration tests (Vitest + jsdom)         |
| `pnpm test:e2e`  | Playwright E2E, desktop and mobile (builds and serves the app) |

The first E2E run needs the browser binary: `pnpm exec playwright install chromium`.

## Project structure

```
src/
├── api/products.ts          fetch + response validation + ApiError
├── hooks/useProduct.ts      TanStack Query options (cache, retry policy)
├── lib/                     pure, framework-free logic (all unit-tested)
│   ├── variants.ts          variant lookup, availability, pricing, stock
│   ├── product.ts           gallery images, categories
│   ├── reviews.ts           summary, filters, pagination, formatting
│   ├── sanitize.ts          description HTML sanitizing
│   └── format.ts            currency and label formatting
├── store/                   Zustand stores (client state only)
│   ├── cart.ts              cart: Immer + persist, selectors
│   ├── wishlist.ts          wishlist: Immer + persist
│   ├── ui.ts                cart drawer + toast
│   └── syncAcrossTabs.ts    reloads a persisted store changed in another tab
├── components/
│   ├── layout/              announcement bar, header, breadcrumbs, footer
│   ├── product/             page, gallery, summary, variation picker, add to cart
│   ├── cart/                drawer (lazy-loaded) and cart line
│   ├── reviews/             summary card, filters, review card, section
│   ├── sections/            related / popular product rails
│   ├── ui/                  quantity stepper, toaster, framed photo
│   └── icons.tsx            icons exported from the Figma file
├── data/demo.ts             labelled demo content (see "Known limitations")
├── types/product.ts         API types
└── test/                    fixtures (real API response), factories, integration tests
e2e/                         Playwright specs
```

## Architecture

```
            EasyOrders API
                  │  fetch + validate (api/products.ts)
                  ▼
   TanStack Query cache  ── server state: product, keyed by [store, slug]
                  │
                  ▼
        ProductPage ──► ProductDetails  ── local state: selection, active image, errors
                              │  pure derivations (lib/variants.ts)
                              ▼
              variant · price · stock · max qty · cart line
                              │  addItem()
                              ▼
   Zustand stores  ── client state: cart (persisted), wishlist (persisted), drawer, toast
                              ▲
        Header badge · CartDrawer · Toaster subscribe with narrow selectors
```

Three kinds of state, each kept where it belongs:

- **Server state** (the product) lives in TanStack Query (React Query). It handles caching, retries, abort
  and loading/error states. It is never copied into a store.
- **Shared client state** (cart, wishlist, drawer, toast) lives in Zustand, because several
  unrelated components read it: the header badge, the drawer and the add-to-cart button.
- **View state** (the current colour/size selection, active image, whether validation errors
  show) is plain `useState` in `ProductDetails`. Nothing outside the product view reads it, so
  a global store would only add indirection.

All business rules are pure functions in `lib/`. Components derive values on each render
instead of syncing them with effects, so there is one source of truth and no stale copies.

## State management

### Cart store (`src/store/cart.ts`)

```ts
interface CartItem {
  lineId: string          // `${productId}:${variantId}`: one line per variant
  productId: string
  variantId: string | null
  name: string
  image: string           // the selected colour's image
  options: { name: string; value: string }[]
  unitPrice: number
  compareAtPrice: number | null
  currency: string        // the product's custom_currency; '' = store currency
  maxQuantity: number     // stock, or 10 when stock is not tracked
  quantity: number
}

addItem(input, quantity) → { lineId, added, quantity }   // merges lines, caps at maxQuantity
updateQuantity(lineId, quantity)                         // clamps to 1…maxQuantity
removeItem(lineId)
clear()
```

- **Immer** (`zustand/middleware/immer`) lets the actions be written as mutations, e.g.
  `line.quantity = next` or `state.items.splice(i, 1)`. Updates are still immutable with
  structural sharing: editing one line leaves the other line objects referentially equal. Each
  `CartLine` is memoized, so only the edited line re-renders. A test asserts this.
- **`addItem` returns what happened.** It reports how many units were actually added, so the
  UI can say "Added 2 — limit of 10 per item" instead of guessing.
- **Selectors** (`selectItemCount`, `selectSubtotal`, `selectSavings`, `selectCurrency`,
  `selectLineQuantity`)
  are plain functions outside the store. Components subscribe to the one number they need, so
  the header badge does not re-render when a price changes.

### Persistence and hydration

- `persist` middleware, localStorage key `eo-cart`, `version: 1`.
- `partialize` stores only `items`; actions and UI state are never written.
- A custom `merge` checks the stored data on hydration. It drops malformed lines, clamps
  quantities to each line's max and gives lines saved without a currency the store's, because localStorage is user-editable and survives deploys.
- localStorage is synchronous, so the store hydrates before the first render. In a
  client-rendered app there is no flash of an empty cart and no hydration mismatch.
- **Cross-tab sync.** One `storage` event listener (`syncAcrossTabs`, started in `App`) calls
  `persist.rehydrate()` on the store whose key changed, so a cart or wishlist change in one tab
  shows up in the others.
- The wishlist is persisted the same way under `eo-wishlist`, without the `merge` check: it only
  stores product IDs, and nothing is priced from it. Drawer and toast state live in a separate,
  non-persisted store (`ui.ts`).

## API integration and data rules

`GET {VITE_API_BASE_URL}/products/slug/{store}/{slug}?join=reviews`

- **Request.** `fetch` with the query's `AbortSignal`, so leaving the page cancels the request.
- **Validation.** The JSON is checked by a type guard before it is trusted; a bad shape
  becomes an `ApiError`.
- **Caching.** `staleTime` is 5 minutes, and the header reuses the same cached query for the
  categories menu.
- **Retries.** 5xx and network errors retry twice; 4xx errors do not. A 404 shows "no longer
  available"; other failures show a **Try again** button.

The real response has a few quirks. Each rule below is unit-tested against the captured response
in `src/test/fixtures/product.json`:

| Quirk in the response                                                              | How the page handles it                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product is 190 on sale for 160, but every variant has `price: 190, sale_price: 0`  | A variant value of `0` means "not set" and inherits the product's value, so the discount survives selecting a size.                                                                                                                                                                                                                                                                                                                                                           |
| `track_stock: false` and every `quantity` is `0`                                   | When stock is not tracked, everything is available and the quantity cap is 10. With tracking on, a variant is orderable if `quantity > 0` or `disable_orders_for_no_stock` is false.                                                                                                                                                                                                                                                                                          |
| Colours are `type: "image"` (photos, not hex values)                               | Swatches show the colour's photo. Choosing a colour moves the gallery to that photo, and showing a colour's photo (thumbnail or arrows) selects that colour if it's available; the product's general photos leave the selection alone. `color` (hex) and `button` (text) types are supported too.                                                                                                                                                                             |
| One image in `images`, plus `thumb` and three colour images                        | The gallery is `thumb + images + colour images`, de-duplicated: 5 images.                                                                                                                                                                                                                                                                                                                                                                                                     |
| "Mules" appears twice under different ids                                          | Categories are de-duplicated by name.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `description` is rich-text HTML with empty `<p><br></p>` spacers and inline styles | It is sanitized with DOMPurify, styles and spacer paragraphs are removed, and links open safely in a new tab.                                                                                                                                                                                                                                                                                                                                                                 |
| `?join=reviews` returns no `reviews` key                                           | API reviews are used when present; otherwise labelled demo reviews are shown (see Known limitations).                                                                                                                                                                                                                                                                                                                                                                         |
| `custom_currency` is empty                                                         | Used when a product fills it, shown as given before the amount (`SAR 160.00`). Empty, as here, means the store currency `VITE_CURRENCY` (EGP, since the store ships within Egypt), written `£160.00` as in the design: Intl only offers `E£` or `EGP 160.00` for the Egyptian pound, and the longer form would also push the mobile stock/rating onto a second line. On its own `£` usually reads as sterling; the footer's currency selector is the one place that says EGP. |

**Variant availability** is checked against the selections of the variations listed _before_
the one being checked (colour before size). Checking against every other selection would trap
the shopper: with size 38 picked, a colour that has no 38 could never be chosen. When a new
colour makes the chosen size unavailable, the size is cleared.

## Components

| Component            | Props                                                                    | Notes                                                                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ProductPage`        | `storeSlug, productSlug`                                                 | Fetches the product; renders skeleton / error / details and the sections below.                                                                                                                                                                              |
| `ProductDetails`     | `product, rating`                                                        | Owns selection state; derives variant, price, stock and the cart line. Opens the gallery on the preselected colour's photo, and a colour's photo selects that colour.                                                                                        |
| `ProductGallery`     | `images, alt, activeIndex, onActiveIndexChange, actions?`                | Controlled. Thumbnails, prev/next with wrap-around, ←/→ keys, hover zoom that follows the cursor, tap to zoom on touch, cross-fade between images. Square photos fill the portrait frames: their top and bottom edges are stretched into the leftover bands. |
| `VariationPicker`    | `variation, value, isAvailable(name), onChange(prop), error?, trailing?` | Headless UI `RadioGroup`: arrow-key navigation, disabled options, error linked with `aria-describedby`. Renders image, colour or text options from the variation `type`.                                                                                     |
| `ProductSummary`     | `name, categories, pricing, currency, stock, rating`                     | Title block and price row.                                                                                                                                                                                                                                   |
| `PriceDisplay`       | `pricing, currency`                                                      | Struck-through original price plus sale price, with screen-reader labels.                                                                                                                                                                                    |
| `ProductDescription` | `html`                                                                   | Sanitized HTML. Collapsed, it keeps the design's height (5 lines mobile, 4 desktop); longer text is cut a line earlier so "See More" fills the last line.                                                                                                    |
| `AddToCart`          | `item, validate(), maxQuantity, canPurchase`                             | Quantity, Add To Cart, Checkout Now (adds and opens the drawer), limit messages, toasts.                                                                                                                                                                     |
| `QuantityStepper`    | `value, min?, max, onChange, label, size?, disabled?`                    | −/+ buttons and a numeric input clamped on blur. Used on the page and in the drawer.                                                                                                                                                                         |
| `CartDrawer`         | —                                                                        | Headless UI `Dialog` (focus trap, Esc, scroll lock). Lines, totals, savings, empty state. Lazy-loaded.                                                                                                                                                       |
| `ReviewsSection`     | `reviews, isDemo`                                                        | Summary ring and distribution, rating/topic filters, tabs, pagination, helpful votes.                                                                                                                                                                        |
| `ProductRail`        | `title, products`                                                        | "Related Product" / "Popular this week" grid: 5 columns on desktop, 3 on tablet, 2 on mobile.                                                                                                                                                                |

Example:

```tsx
<VariationPicker
  variation={sizeVariation}
  value={selection.size}
  isAvailable={(name) => isOptionAvailable(product, selection, 'size', name)}
  onChange={(prop) => setSelection((s) => selectOption(product, s, 'size', prop.name))}
  error={showErrors && !selection.size ? 'Please select a size.' : undefined}
/>
```

## Design implementation

- **Values come from the Figma file, not screenshots.** Sizes, spacing, font sizes and line
  heights, letter-spacing, colours and radii were read from the Figma REST API. The Web frame is
  1512px wide with a 1200px content column; the Mobile frame is 375px wide with 20px gutters.
  They are encoded as Tailwind theme tokens in `src/index.css`.
- **Fonts.** Clash Grotesk (400/500/600, ITF Free Font License via Fontshare) and Raleway 700
  (used only for the "Description:" heading) are self-hosted as `woff2`.
- **Borders.** Figma draws strokes inside a box, while CSS borders add to it. Bordered boxes
  therefore use 1px (0.8px on the dashed cards) less padding than the Figma value.
- **Icons** are the design's own SVG paths, exported from Figma, using `currentColor`.
- **Logo** is the design's own image (a 207×39 PNG from the Figma file), shown in its 170×32 slot
  (140×26 in the mobile header). The footer copyright text is copied from the design as well.
- **Breakpoints.**
  - The base styles implement the **mobile** frame.
  - `md` (768px) switches to a balanced two-column layout for **tablet**. The design has no
    tablet frame, so this layout follows the README's "balanced two-column" description.
  - `lg` (1024px) switches to the desktop type scale.
  - `xl` (1280px) is the exact **desktop** frame: 545px gallery, 520px info column,
    `justify-between`.

### Deliberate deviations from the design

| Design                                                        | Implementation                                                                                        | Why                                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Brand line ("John Lewis ANYDAY")                              | Product categories                                                                                    | The API has no brand field; this also covers the "categories/tags" requirement |
| "1,238 Sold" next to the price                                | Stock status (in stock / only N left / out of stock)                                                  | No sales count in the API; covers the "stock status indicator" requirement     |
| No quantity selector                                          | A "Quantity" row styled like the size row                                                             | Required by the task                                                           |
| Mobile "View Size Chart" overflows the 335px column           | Right-aligned inside the column                                                                       | Bug in the mobile frame                                                        |
| Thumbnails have no selected state                             | A 1px ink ring on the active thumbnail                                                                | Users need to see which image is shown                                         |
| No cart drawer in the design                                  | Drawer built with the design's tokens (type, colours, radii, dashed dividers)                         | Required by the task                                                           |
| No demo label on the reviews                                  | A "Sample reviews" note on the heading row, so the layout below still matches                         | The reviews are placeholder data (see Known limitations)                       |
| Mobile "Size" label is 20px, "Color" is 18px                  | Both 18px                                                                                             | Inconsistency in the mobile frame                                              |
| Mobile copyright in Inter, language/currency in Space Grotesk | Clash Grotesk, as on desktop                                                                          | The desktop frame sets the same text in Clash Grotesk                          |
| Portrait photos fill the image frames                         | The API's photos are square: shown whole, with their top and bottom edges stretched to fill the frame | Cropping them to fill would cut off the shoe                                   |
| Desktop thumbnail row starts 3px left of the main image       | Aligned with the image                                                                                | Slip in the desktop frame                                                      |
| Footer currency selector says "USD"                           | "EGP", from `VITE_CURRENCY`                                                                           | It names the currency the prices are in; the mock pairs £ prices with USD      |

## Accessibility and performance

**Accessibility**

- Semantic landmarks, a skip link and one `h1`.
- Variations are radio groups with arrow-key support. The gallery responds to ←/→, and every
  icon button has a label.
- The validation error is linked to its radio group (`aria-invalid` + `aria-describedby`), and
  focus moves to the first missing choice.
- The drawer and size chart are modal dialogs with focus trap, Esc and restored focus.
- Toasts and gallery changes are announced through `aria-live`, prices have screen-reader
  labels, and focus outlines are visible.

**Performance**

- The main image loads eagerly with `fetchpriority="high"`; thumbnails, swatches and cards use
  `loading="lazy"`. Every image has intrinsic `width`/`height` and sits in a fixed
  `aspect-ratio` box, so there is no layout shift.
- The cart drawer is code-split and preloaded when the cart button is hovered or focused.
- Hover zoom writes CSS variables directly on the element, so mouse moves cause no React
  renders. The countdown chip is isolated, so its once-a-second tick re-renders only itself.
- Zustand selectors are narrow, `CartLine` and `ReviewCard` are memoized, and Immer's
  structural sharing keeps untouched lines stable.
- Production JS is about 155 kB gzipped (React 19, Headless UI, TanStack Query, DOMPurify);
  the cart drawer is a separate chunk.

## Testing

```bash
pnpm test           # 80 tests: unit + component + integration (about 2s)
pnpm test:e2e       # Playwright: desktop (1512px) and mobile (Pixel 7)
```

| Layer       | Files                                                                    | Covers                                                                                                                                                            |
| ----------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit: store | `store/cart.test.ts`                                                     | add/merge/cap, update/clamp, remove/clear, selectors, structural sharing, persistence (partialize, version, malformed data, clamping on rehydrate)                |
| Unit: logic | `lib/*.test.ts`                                                          | variant lookup, availability (incl. the "trap" case), price fallback, stock, gallery, categories, sanitizing, reviews summary/filters/pagination                  |
| Component   | `VariationPicker`, `QuantityStepper`, `ProductGallery`, `ReviewsSection` | selection, disabled options, keyboard, clamping, zoom, lazy images, filters, votes                                                                                |
| Integration | `test/cart-flow.integration.test.tsx`                                    | the whole app with a mocked `fetch`: validation, add two variants, drawer totals and savings, quantity edits, remove to empty, persistence, colour ↔ gallery, 404 |
| E2E         | `e2e/product-page.spec.ts`                                               | validate → add → **reload persists** → drawer edits → remove → Esc; Checkout Now; colour → gallery; keyboard; API failure → retry                                 |

Tests use the **real API response** captured as a fixture. `trackedProduct()` derives
stock-tracked variants from it, to exercise the "unavailable combination" rules that the live
product never triggers.

## Deployment

Live on Vercel from `main`: https://easy-orders-product-page-lac.vercel.app/

The build is a static SPA (`dist/`) and can be hosted anywhere.

**Vercel:** import the repository. Vite and pnpm are detected from the config and
`pnpm-lock.yaml` (build `pnpm build`, output `dist`).

**Netlify:** build command `pnpm build`, publish directory `dist`.

**Any static host:** run `pnpm build` and upload `dist/`.

No environment variables are required in production; set the `VITE_*` variables above only to
point at another store or product. The API sends `Access-Control-Allow-Origin: *`, so no proxy
is needed.

## Bonus features

- **Wishlist.** The heart on the gallery is persisted, and the header shows a count badge.
- **Social sharing.** Uses the Web Share API, falling back to copying the link.
- **Product reviews display.** Summary, distribution, filters, tabs, pagination and helpful
  votes.
- **Product recommendations.** Related Product and Popular this week rails.
- **Keyboard navigation.** Radio groups, gallery arrow keys, dialogs, skip link.

## Known limitations

- **Demo content.** The API returns no reviews and has no related or popular products endpoint,
  but the design has all three sections. They are filled from `src/data/demo.ts`, which is
  clearly marked, uses this store's own photos and placeholder numbers in the style of the
  design. The reviews section shows a "Sample reviews" note on its heading row. Real reviews replace the demo set
  automatically when the API returns any. The product summary's rating comes from the same
  source, so the two always agree.
- Search, Sign in, the footer links and the language/currency selectors are visual only; they
  are outside this page's scope.
- "Checkout" in the drawer shows a notice; there is no checkout endpoint in scope.
- "View Size Chart" lists the available sizes; the API has no measurements.
- The mobile gallery has no swipe gesture; the thumbnails and arrows work by tap.

/**
 * Demo content: the API returns no reviews and has no related/popular products, but the design has
 * all three sections. Real reviews replace these when the API returns any.
 */
import type { ReviewItem } from '../lib/reviews'

export interface ProductCardData {
  id: string
  brand: string
  name: string
  price: number
  rating: number
  sold: number
  image: string
}

const img = (file: string) => `https://easyorders.fra1.digitaloceanspaces.com/${file}`

export const relatedProducts: ProductCardData[] = [
  {
    id: 'r1',
    brand: 'Achilles',
    name: 'Leather Wingtip Boot, Brown',
    price: 210,
    rating: 4.8,
    sold: 1238,
    image: img('1735836892282056854.webp'),
  },
  {
    id: 'r2',
    brand: 'Achilles Pro',
    name: 'Suede Runner, Black',
    price: 190,
    rating: 4.8,
    sold: 1238,
    image: img('1734958738245433660.webp'),
  },
  {
    id: 'r3',
    brand: 'Achilles',
    name: 'Suede Desert Boot, Brown',
    price: 175,
    rating: 4.5,
    sold: 620,
    image: img('1735836944747077894.webp'),
  },
  {
    id: 'r4',
    brand: 'Achilles',
    name: 'Suede Chukka Boot, Black',
    price: 175,
    rating: 4.6,
    sold: 238,
    image: img('1735836957769748053.webp'),
  },
  {
    id: 'r5',
    brand: 'Achilles',
    name: 'Moc Toe Boot, Beige',
    price: 199,
    rating: 4.8,
    sold: 1238,
    image: img('1735836966489475540.jpg'),
  },
  {
    id: 'r6',
    brand: 'Achilles Pro',
    name: 'Leather Runner, Black',
    price: 160,
    rating: 4.7,
    sold: 412,
    image: img('1734958738245433660.webp'),
  },
]

export const popularProducts: ProductCardData[] = [
  relatedProducts[4]!,
  relatedProducts[3]!,
  relatedProducts[0]!,
  relatedProducts[2]!,
  relatedProducts[1]!,
  relatedProducts[5]!,
].map((p) => ({ ...p, id: `p-${p.id}` }))

const title = 'This is amazing product I have.'

export const demoReviews: ReviewItem[] = [
  {
    id: 'd1',
    rating: 5,
    title,
    body: 'Comfortable from day one and the suede looks great.',
    author: 'Darrell Steward',
    createdAt: '2020-07-02T15:29:00',
    likes: 128,
    topics: ['Product Quality'],
    hasMedia: false,
  },
  {
    id: 'd2',
    rating: 5,
    title,
    author: 'Darlene Robertson',
    createdAt: '2020-07-02T13:04:00',
    likes: 82,
    topics: ['Seller Services'],
    hasMedia: false,
  },
  {
    id: 'd3',
    rating: 5,
    title,
    body: 'True to size. Delivery took three days to Cairo.',
    author: 'Kathryn Murphy',
    createdAt: '2020-06-26T22:03:00',
    likes: 9,
    topics: ['Shipment', 'Match with Description'],
    hasMedia: false,
  },
  {
    id: 'd4',
    rating: 5,
    title,
    author: 'Ronald Richards',
    createdAt: '2020-07-07T10:14:00',
    likes: 124,
    topics: ['Product Price'],
    hasMedia: false,
  },
  {
    id: 'd5',
    rating: 4,
    title: 'Great look, a little stiff at first.',
    body: 'Softened after a week of wear.',
    author: 'Jane Cooper',
    createdAt: '2020-06-20T09:41:00',
    likes: 31,
    topics: ['Product Quality'],
    hasMedia: false,
  },
  {
    id: 'd6',
    rating: 4,
    title: 'Good value for the price.',
    author: 'Cody Fisher',
    createdAt: '2020-06-18T18:22:00',
    likes: 12,
    topics: ['Product Price'],
    hasMedia: false,
  },
  {
    id: 'd7',
    rating: 5,
    title: 'Exactly as pictured.',
    body: 'Colour matches the photos.',
    author: 'Esther Howard',
    createdAt: '2020-06-11T12:00:00',
    likes: 7,
    topics: ['Match with Description'],
    hasMedia: false,
  },
  {
    id: 'd8',
    rating: 3,
    title: 'Runs slightly narrow.',
    body: 'Consider a size up if you have wide feet.',
    author: 'Guy Hawkins',
    createdAt: '2020-06-02T16:30:00',
    likes: 4,
    topics: ['Product Quality'],
    hasMedia: false,
  },
  {
    id: 'd9',
    rating: 5,
    title,
    author: 'Leslie Alexander',
    createdAt: '2020-05-28T08:15:00',
    likes: 2,
    topics: ['Seller Services', 'Shipment'],
    hasMedia: false,
  },
]

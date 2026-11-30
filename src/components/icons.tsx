import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M14.5835 14.5833L18.3335 18.3333" />
      <path d="M16.6665 9.16669C16.6665 5.02455 13.3087 1.66669 9.1665 1.66669C5.02437 1.66669 1.6665 5.02455 1.6665 9.16669C1.6665 13.3089 5.02437 16.6667 9.1665 16.6667C13.3087 16.6667 16.6665 13.3089 16.6665 9.16669Z" />
    </svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M15 8C15 8 11.3176 13 10 13C8.68233 13 5 8 5 8" />
    </svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M12 5C12 5 7.00001 8.68242 7 10C6.99999 11.3177 12 15 12 15" />
    </svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M8 5C8 5 13 8.68242 13 10C13 11.3177 8 15 8 15" />
    </svg>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.25} {...props}>
      <path d="M5.48131 12.9013C4.30234 13.6033 1.21114 15.0367 3.09389 16.8305C4.01359 17.7066 5.03791 18.3333 6.32573 18.3333H13.6743C14.9621 18.3333 15.9864 17.7066 16.9061 16.8305C18.7888 15.0367 15.6977 13.6033 14.5187 12.9013C11.754 11.2551 8.24599 11.2551 5.48131 12.9013Z" />
      <path d="M13.75 5.41669C13.75 7.48775 12.0711 9.16669 10 9.16669C7.92893 9.16669 6.25 7.48775 6.25 5.41669C6.25 3.34562 7.92893 1.66669 10 1.66669C12.0711 1.66669 13.75 3.34562 13.75 5.41669Z" />
    </svg>
  )
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base} strokeWidth={1.5} fill={filled ? 'currentColor' : 'none'} {...props}>
      <path d="M16.2187 3.32846C13.9839 1.95769 12.0335 2.51009 10.8618 3.39001C10.3813 3.7508 10.1412 3.93119 9.99984 3.93119C9.8585 3.93119 9.61834 3.7508 9.13784 3.39001C7.96619 2.51009 6.01574 1.95769 3.78104 3.32846C0.848228 5.12745 0.184604 11.0624 6.94944 16.0695C8.23794 17.0232 8.88217 17.5 9.99984 17.5C11.1175 17.5 11.7618 17.0232 13.0503 16.0695C19.8151 11.0624 19.1514 5.12745 16.2187 3.32846Z" />
    </svg>
  )
}

export function CartIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M9.58317 6.66669H16.8298C17.3505 6.66669 17.6108 6.66669 17.8014 6.75072C18.6445 7.12244 18.2676 8.05898 18.1258 8.73202C18.1003 8.85294 18.0173 8.95585 17.9012 9.01102C17.4193 9.23969 17.0817 9.67344 16.9931 10.1779L16.4993 12.9899C16.282 14.2271 16.2078 15.9953 15.1235 16.8669C14.328 17.5 13.1818 17.5 10.8894 17.5H9.11026C6.81786 17.5 5.67167 17.5 4.87617 16.8669C3.79194 15.9952 3.71766 14.2271 3.50039 12.9899L3.00656 10.1779C2.91798 9.67344 2.58045 9.23969 2.09851 9.01102C1.98231 8.95585 1.89944 8.85294 1.87396 8.73202C1.73212 8.05898 1.35517 7.12244 2.19827 6.75072C2.38887 6.66669 2.64919 6.66669 3.16981 6.66669H6.24984" />
      <path d="M11.6668 10H8.3335" />
      <path d="M5.4165 9.16667L8.33317 2.5M12.4998 2.5L14.5832 6.66667" />
    </svg>
  )
}

export function ShareIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.25} {...props}>
      <path d="M15 5.83337C15.6454 5.96719 16.1323 6.19053 16.5237 6.56328C17.5 7.49322 17.5 8.98996 17.5 11.9834C17.5 14.9768 17.5 16.4735 16.5237 17.4035C15.5474 18.3334 13.976 18.3334 10.8333 18.3334H9.16667C6.02397 18.3334 4.45262 18.3334 3.47631 17.4035C2.5 16.4735 2.5 14.9768 2.5 11.9834C2.5 8.98996 2.5 7.49322 3.47631 6.56328C3.86765 6.19053 4.35458 5.96719 5 5.83337" />
      <path d="M10.0211 1.66706L10 11.6666M12.5 4.10735C12.5 4.10735 11.1276 2.45027 10.3723 1.81253C10.2635 1.7206 10.1426 1.6721 10.0211 1.66706C9.88558 1.66145 9.74925 1.70989 9.62775 1.8124C8.87242 2.45001 7.5 4.10735 7.5 4.10735" />
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.25} {...props}>
      <path d="M3.3335 4.16669H16.6668" />
      <path d="M3.3335 10H16.6668" />
      <path d="M3.3335 15.8333H16.6668" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M15 5L5 15M5 5L15 15" />
    </svg>
  )
}

export function MinusIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M4.5 10H15.5" />
    </svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.5} {...props}>
      <path d="M10 4.5V15.5M4.5 10H15.5" />
    </svg>
  )
}

export function BreadcrumbArrowIcon(props: IconProps) {
  return (
    <svg {...base} width={12} height={12} viewBox="0 0 12 12" strokeWidth={1.5} {...props}>
      <path d="M4.45508 9.96004L7.71508 6.70004C8.10008 6.31504 8.10008 5.68504 7.71508 5.30004L4.45508 2.04004" />
    </svg>
  )
}

export function StarIcon(props: IconProps) {
  return (
    <svg width={19} height={18} viewBox="0 0 19 18" aria-hidden focusable={false} {...props}>
      <path
        fill="currentColor"
        d="M8.45223 0.696437C8.75396 -0.232166 10.0677 -0.232167 10.3694 0.696436L11.9 5.40719C12.035 5.82248 12.4219 6.10364 12.8586 6.10364H17.8118C18.7882 6.10364 19.1941 7.35307 18.4042 7.92698L14.397 10.8384C14.0438 11.095 13.8959 11.55 14.0309 11.9653L15.5615 16.676C15.8632 17.6046 14.8004 18.3768 14.0105 17.8029L10.0033 14.8915C9.65 14.6348 9.17164 14.6348 8.81838 14.8915L4.81117 17.8029C4.02126 18.3768 2.95843 17.6046 3.26015 16.676L4.79077 11.9653C4.9257 11.55 4.77788 11.095 4.42462 10.8384L0.417413 7.92698C-0.372504 7.35307 0.0334595 6.10364 1.00985 6.10364H5.96303C6.39969 6.10364 6.78668 5.82248 6.92162 5.40719L8.45223 0.696437Z"
      />
    </svg>
  )
}

export function RatingStarIcon(props: IconProps) {
  return <StarIcon viewBox="-1.9 -2.4 22.8 22.8" {...props} />
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} strokeWidth={1.75} {...props}>
      <path d="M4.5 10.5L8 14L15.5 6.5" />
    </svg>
  )
}

export function ThumbUpIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg
      {...base}
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      fill={filled ? 'currentColor' : 'none'}
      {...props}
    >
      <path d="M7.48 18.35l3.1 2.4c.4.4 1.3.6 1.9.6h3.8c1.2 0 2.5-.9 2.8-2.1l2.4-7.3c.5-1.4-.4-2.6-1.9-2.6h-4c-.6 0-1.1-.5-1-1.2l.5-3.2c.2-.9-.4-1.9-1.3-2.2-.8-.3-1.8.1-2.2.7l-4.1 6.1" />
      <path d="M2.38 18.35v-9.8c0-1.4.6-1.9 2-1.9h1c1.4 0 2 .5 2 1.9v9.8c0 1.4-.6 1.9-2 1.9h-1c-1.4 0-2-.5-2-1.9z" />
    </svg>
  )
}

export function FilterIcon(props: IconProps) {
  return (
    <svg {...base} viewBox="0 0 24 24" strokeWidth={1.5} {...props}>
      <path d="M4 5h16l-6 7.5V19l-4 1.5v-8L4 5z" />
    </svg>
  )
}

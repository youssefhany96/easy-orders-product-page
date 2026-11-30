import { useId, type FormEvent } from 'react'
import flagUs from '../../assets/flag-us.svg'
import { config } from '../../config'
import { useToastStore } from '../../store/ui'
import { ChevronDownIcon, ChevronRightIcon } from '../icons'
import { Logo } from './Logo'

const columns = [
  { title: 'Shop', links: ['My account', 'Login', 'Wishlist', 'Cart'] },
  {
    title: 'Information',
    links: ['Shipping Policy', 'Returns & Refunds', 'Cookies Policy', 'Frequently asked'],
  },
  { title: 'Company', links: ['About us', 'Privacy Policy', 'Terms & Conditions', 'Contact Us'] },
]

const socials = [
  {
    label: 'Facebook',
    path: (
      <path
        d="M13.938 16.4609V19.4609H16.188V24.7109H19.188V19.4609H21.438L22.188 16.4609H19.188V14.9609C19.188 14.762 19.267 14.5713 19.4077 14.4306C19.5483 14.29 19.7391 14.2109 19.938 14.2109H22.188V11.2109H19.938C18.9434 11.2109 17.9896 11.606 17.2863 12.3093C16.5831 13.0125 16.188 13.9664 16.188 14.9609V16.4609H13.938Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    label: 'Instagram',
    path: (
      <path
        transform="translate(-52 0)"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M75.4932 14.9609C75.4932 13.7183 74.4858 12.7109 73.2432 12.7109H67.2432C66.0005 12.7109 64.9932 13.7183 64.9932 14.9609V20.9609C64.9932 22.2036 66.0005 23.2109 67.2432 23.2109H73.2432C74.4858 23.2109 75.4932 22.2036 75.4932 20.9609V14.9609ZM76.9932 20.9609C76.9932 23.032 75.3142 24.7109 73.2432 24.7109H67.2432C65.1721 24.7109 63.4932 23.032 63.4932 20.9609V14.9609C63.4932 12.8899 65.1721 11.2109 67.2432 11.2109H73.2432C75.3142 11.2109 76.9932 12.8899 76.9932 14.9609V20.9609ZM71.7432 17.9609C71.7432 17.1325 71.0716 16.4609 70.2432 16.4609C69.4147 16.4609 68.7432 17.1325 68.7432 17.9609C68.7432 18.7894 69.4147 19.4609 70.2432 19.4609C71.0716 19.4609 71.7432 18.7894 71.7432 17.9609ZM73.2432 17.9609C73.2432 19.6178 71.9 20.9609 70.2432 20.9609C68.5863 20.9609 67.2432 19.6178 67.2432 17.9609C67.2432 16.3041 68.5863 14.9609 70.2432 14.9609C71.9 14.9609 73.2432 16.3041 73.2432 17.9609ZM73.6182 13.8359C73.204 13.8359 72.8682 14.1727 72.8682 14.5869C72.8683 15.001 73.204 15.3369 73.6182 15.3369C74.0323 15.3369 74.368 15.001 74.3682 14.5869C74.3682 14.1727 74.0324 13.8359 73.6182 13.8359Z"
      />
    ),
  },
  {
    label: 'Twitter',
    path: (
      <path
        transform="translate(-104 0)"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M129.227 11.9296C128.477 12.2971 127.742 12.4464 126.977 12.6721C126.136 11.7234 124.89 11.6709 123.692 12.1194C122.494 12.5679 121.71 13.6644 121.727 14.9221V15.6721C119.293 15.7344 117.126 14.6259 115.727 12.6721C115.727 12.6721 112.591 18.2469 118.727 20.9221C117.323 21.8574 115.923 22.4881 114.227 22.4221C116.708 23.7744 119.412 24.2394 121.753 23.5599C124.438 22.7799 126.644 20.7676 127.491 17.7534C127.743 16.8366 127.869 15.8895 127.864 14.9386C127.862 14.7519 128.996 12.8596 129.227 11.9289V11.9296Z"
      />
    ),
  },
  {
    label: 'Email',
    path: (
      <path
        transform="translate(-156 0)"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M180.204 15.5732L174.62 19.2959C174.368 19.4638 174.04 19.4638 173.788 19.2959L168.204 15.5732V21.6719C168.204 22.0861 168.54 22.4219 168.954 22.4219H179.454C179.868 22.4219 180.204 22.0861 180.204 21.6719V15.5732ZM168.288 13.8265L174.204 17.7705L180.12 13.8265C179.995 13.5861 179.744 13.4219 179.454 13.4219H168.954C168.664 13.4219 168.413 13.5861 168.288 13.8265ZM181.704 14.1586C181.697 12.9221 180.692 11.9219 179.454 11.9219H168.954C167.716 11.9219 166.711 12.9221 166.704 14.1586M181.704 14.1812V21.6719C181.704 22.9145 180.697 23.9219 179.454 23.9219H168.954C167.712 23.9219 166.704 22.9145 166.704 21.6719V14.1812M181.704 14.1719V14.1812Z"
      />
    ),
  },
]

function NewsletterForm() {
  const inputId = useId()
  const show = useToastStore((s) => s.show)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.currentTarget.reset()
    show({ message: 'Thanks! You are on the list.', tone: 'success' })
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-[298px] max-w-full items-center gap-8 border-b-[0.5px] border-ink"
    >
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <input
        id={inputId}
        type="email"
        required
        placeholder="Get latest offers to your inbox"
        className="h-9 min-w-0 flex-1 bg-transparent text-base leading-[25.6px] font-medium tracking-[0.01em] text-ink placeholder:text-[#787a7c] focus:outline-none"
      />
      <button
        type="submit"
        className="mb-[-0.5px] flex h-9 w-[52px] shrink-0 items-center justify-center rounded-lg bg-ink text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        aria-label="Subscribe"
      >
        <ChevronRightIcon />
      </button>
    </form>
  )
}

export function Footer() {
  return (
    <footer className="mt-14 bg-surface md:mt-20">
      <div className="mx-auto w-full max-w-[1240px] px-5 pt-[62px] pb-8 md:pt-[72px]">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between md:gap-10">
          <div className="flex flex-col gap-6 md:h-40 md:gap-5">
            <div className="flex flex-col items-start gap-10">
              <Logo className="h-8 w-[170px]" />
              <NewsletterForm />
            </div>
            <ul className="flex gap-4">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={`#${social.label.toLowerCase()}`}
                    className="flex size-9 items-center justify-center rounded-full bg-white text-[#121212] hover:bg-surface-strong"
                    aria-label={social.label}
                  >
                    <svg width={36} height={36} viewBox="0 0 36 36" fill="none" aria-hidden>
                      {social.path}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-[134px_134px] gap-x-[58px] gap-y-[25px] max-[346px]:grid-cols-2 max-[346px]:gap-x-4 md:-mr-1.5 md:flex md:gap-[120px]">
            {columns.map((column) => (
              <div
                key={column.title}
                className="flex w-[134px] flex-col gap-3.5 max-[346px]:w-auto"
              >
                <h2 className="text-lg leading-6 font-medium text-[#121212] md:text-sm md:font-semibold">
                  {column.title}
                </h2>
                {/* Line height on the list, so each item is 22px tall rather than the inherited 24px. */}
                <ul className="flex flex-col gap-3 text-sm leading-[22px]">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-[#3e3e59] hover:text-ink md:text-ink">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-[33.5px] dashed-divider md:mt-[72px] md:h-px" />
        <div className="flex flex-col gap-6 pt-9 md:flex-row md:items-start md:justify-between md:pt-[23px]">
          <p className="text-sm leading-[22px] text-[#3e3e59]">© John Lewis plc 2001 - 2024</p>
          <div className="-mr-[3px] flex justify-end gap-4 md:mr-1 md:gap-8">
            <button
              type="button"
              className="flex items-center gap-2 text-sm leading-6 font-medium text-[#121212]"
            >
              <img src={flagUs} alt="" width={18} height={14} />
              <span className="flex items-center gap-0.5">
                English
                <ChevronDownIcon className="size-[18px]" />
              </span>
            </button>
            <button
              type="button"
              className="flex items-center gap-0.5 text-sm leading-6 font-medium text-[#121212]"
            >
              {config.currency}
              <ChevronDownIcon className="size-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

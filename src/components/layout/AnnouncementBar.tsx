import { useEffect, useState } from 'react'

function minutesSecondsToNextHour(now: Date): string {
  const remaining = 3600 - (now.getMinutes() * 60 + now.getSeconds())
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function Countdown() {
  const [label, setLabel] = useState(() => minutesSecondsToNextHour(new Date()))

  useEffect(() => {
    const id = window.setInterval(() => setLabel(minutesSecondsToNextHour(new Date())), 1000)
    return () => window.clearInterval(id)
  }, [])

  // Fixed width: Clash Grotesk's digits are proportional, so the chip would resize every second.
  return (
    <span
      className="-ml-[21px] flex h-4 w-11 shrink-0 items-center justify-center rounded-full bg-chip text-[11px] leading-[11px] font-medium md:ml-0 md:h-[18px] md:w-[49px] md:text-xs md:leading-3"
      role="timer"
      aria-label={`Offer ends in ${label}`}
    >
      {label}
    </span>
  )
}

export function AnnouncementBar() {
  return (
    <div className="bg-ink px-5 py-3 text-white">
      <p className="mx-auto flex w-fit items-end text-sm leading-[16.8px] font-medium md:w-[540px] md:max-w-full md:items-center md:gap-4">
        <span className="max-w-[220px] md:max-w-none">
          New season coming!&nbsp; Discount 10% for all product!&nbsp; Checkout&nbsp;Now!
        </span>
        <Countdown />
      </p>
    </div>
  )
}

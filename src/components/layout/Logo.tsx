import logo from '../../assets/logo.png'

export function Logo({
  className = 'h-[26px] w-[140px] md:h-8 md:w-[170px]',
}: {
  className?: string
}) {
  return (
    <a
      href="/"
      className="inline-flex shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <img
        src={logo}
        alt="John Lewis & Partners, home"
        width={170}
        height={32}
        className={`object-contain object-left ${className}`}
      />
    </a>
  )
}

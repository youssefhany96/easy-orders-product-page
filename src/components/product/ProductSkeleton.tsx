const block = 'animate-pulse rounded-lg bg-surface'

export function ProductSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-y-14 md:grid-cols-2 md:gap-x-10 lg:gap-x-16 xl:grid-cols-[545px_520px] xl:justify-between"
      aria-busy
      aria-label="Loading product"
      role="status"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_44px] gap-x-3 gap-y-5 lg:grid-cols-[minmax(0,1fr)_52px] lg:gap-x-[35px]">
        <div className={`${block} aspect-[458/610]`} />
        <div className="flex flex-col gap-5">
          <div className={`${block} size-11 lg:size-[52px]`} />
          <div className={`${block} size-11 lg:size-[52px]`} />
        </div>
        <div className="col-span-2 grid grid-cols-5 gap-[14.7px] lg:gap-5 xl:col-span-1">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={`${block} aspect-[76/100]`} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-5">
        <div className={`${block} h-4 w-40`} />
        <div className={`${block} h-10 w-full`} />
        <div className={`${block} h-8 w-48`} />
        <div className={`${block} mt-6 h-24 w-full`} />
        <div className={`${block} mt-4 h-10 w-80`} />
        <div className={`${block} h-10 w-72`} />
        <div className={`${block} mt-6 h-14 w-full`} />
      </div>
      <span className="sr-only">Loading product…</span>
    </div>
  )
}

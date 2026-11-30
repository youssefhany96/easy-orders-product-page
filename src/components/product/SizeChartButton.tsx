import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useState } from 'react'
import type { Variation } from '../../types/product'
import { CloseIcon } from '../icons'

export function SizeChartButton({ variation }: { variation: Variation }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shrink-0 text-base leading-[19.2px] font-medium text-gray-strong underline underline-offset-2 hover:text-ink"
      >
        View Size Chart
      </button>

      <Dialog open={open} onClose={setOpen} className="relative z-50">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-black/40 transition-opacity duration-200 data-closed:opacity-0"
        />
        <div className="fixed inset-0 flex items-center justify-center p-5">
          <DialogPanel
            transition
            className="w-full max-w-sm rounded-lg bg-white p-6 transition duration-200 data-closed:scale-95 data-closed:opacity-0"
          >
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl leading-6 font-semibold text-ink-title">
                Size chart
              </DialogTitle>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-sm p-1 text-gray-strong hover:text-ink"
                aria-label="Close size chart"
              >
                <CloseIcon />
              </button>
            </div>
            <p className="mt-4 text-sm leading-[22px] text-gray-body">
              Available sizes (EU): {variation.props.map((p) => p.name).join(', ')}.
            </p>
            <p className="mt-2 text-sm leading-[22px] text-gray-body">
              Detailed measurements are not provided for this product.
            </p>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  )
}

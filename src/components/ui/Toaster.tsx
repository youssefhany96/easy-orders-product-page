import { useEffect } from 'react'
import { useToastStore } from '../../store/ui'
import { CheckIcon, CloseIcon } from '../icons'

const DISMISS_AFTER_MS = 4000

export function Toaster() {
  const toast = useToastStore((s) => s.toast)
  const dismiss = useToastStore((s) => s.dismiss)

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(dismiss, DISMISS_AFTER_MS)
    return () => window.clearTimeout(id)
  }, [toast, dismiss])

  return (
    // The live region stays mounted so screen readers announce each new message.
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-4 md:justify-end md:p-6"
    >
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-sm animate-slide-up items-center gap-3 rounded-lg bg-ink px-4 py-3 text-white shadow-lg"
          data-testid="toast"
        >
          {toast.tone === 'success' && (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success">
              <CheckIcon className="size-4" />
            </span>
          )}
          <p
            className={`flex-1 text-sm leading-5 font-medium ${toast.tone === 'error' ? 'text-[#ffb4a2]' : ''}`}
          >
            {toast.message}
          </p>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick()
                dismiss()
              }}
              className="shrink-0 text-sm font-semibold underline underline-offset-2"
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            onClick={dismiss}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label="Dismiss"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

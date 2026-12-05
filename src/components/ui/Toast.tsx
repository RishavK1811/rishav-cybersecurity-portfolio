import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export interface ToastOptions {
  message: string
  detail?: string
}

interface ToastState extends ToastOptions {
  id: number
}

interface ToastContextValue {
  showToast: (options: ToastOptions | string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const AUTO_DISMISS_MS = 2500

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fall back cleanly when Clipboard API is restricted
  }

  if (typeof document === 'undefined') return false

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()

  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const showToast = useCallback(
    (options: ToastOptions | string) => {
      const normalized: ToastOptions =
        typeof options === 'string' ? { message: options } : options

      clearTimer()
      setToast({ ...normalized, id: Date.now() })

      timerRef.current = window.setTimeout(() => {
        setToast(null)
        timerRef.current = null
      }, AUTO_DISMISS_MS)
    },
    [clearTimer]
  )

  useEffect(() => clearTimer, [clearTimer])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        className="pointer-events-none fixed bottom-[76px] sm:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 w-full max-w-md flex justify-center"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0B0F16]/95 backdrop-blur-xl border border-white/[0.12] shadow-[0_18px_42px_-8px_rgba(0,0,0,0.85),0_0_0_1px_rgba(16,185,129,0.2)] max-w-full"
            >
              <CheckCircle2
                size={16}
                className="text-[#10B981] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs sm:text-[13px] font-medium text-[#F8FAFC] truncate">
                {toast.message}
              </span>
              {toast.detail && (
                <span className="hidden sm:inline-block font-mono text-[11px] text-[#6EE7B7] border-l border-white/[0.1] pl-2.5 truncate max-w-[180px]">
                  {toast.detail}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import type { Role } from '@/types'
import { useLanguage } from './i18n'

/* Theme */
type Theme = 'light' | 'dark'
const ThemeCtx = createContext<{ theme: Theme; toggle: () => void; setTheme: (t: Theme) => void } | null>(null)

function initialTheme(): Theme {
  const saved = localStorage.getItem('yam-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('yam-theme', theme)
  }, [theme])
  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  const value = useMemo(() => ({ theme, toggle, setTheme }), [theme, toggle])
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}
export const useTheme = () => useContext(ThemeCtx)!

/* Session role */
const RoleCtx = createContext<{
  role: Role
  volunteerId: string | null
  setRole: (r: Role, volunteerId?: string) => void
} | null>(null)
export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => {
    const saved = sessionStorage.getItem('yam-role')
    if (saved === 'admin') return 'admin'
    if (saved === 'volunteer' && sessionStorage.getItem('yam-volunteer-id')) return 'volunteer'
    return 'public'
  })
  const [volunteerId, setVolunteerId] = useState<string | null>(() =>
    sessionStorage.getItem('yam-role') === 'volunteer'
      ? sessionStorage.getItem('yam-volunteer-id')
      : null,
  )
  const setRole = useCallback((r: Role, id?: string) => {
    if (r === 'public') {
      sessionStorage.removeItem('yam-role')
      sessionStorage.removeItem('yam-volunteer-id')
      setVolunteerId(null)
    } else if (r === 'volunteer' && id) {
      sessionStorage.setItem('yam-role', r)
      sessionStorage.setItem('yam-volunteer-id', id)
      setVolunteerId(id)
    } else if (r === 'admin') {
      sessionStorage.setItem('yam-role', r)
      sessionStorage.removeItem('yam-volunteer-id')
      setVolunteerId(null)
    } else {
      sessionStorage.removeItem('yam-role')
      sessionStorage.removeItem('yam-volunteer-id')
      setVolunteerId(null)
      setRoleState('public')
      return
    }
    setRoleState(r)
  }, [])
  const value = useMemo(() => ({ role, volunteerId, setRole }), [role, volunteerId, setRole])
  return <RoleCtx.Provider value={value}>{children}</RoleCtx.Provider>
}
export const useRole = () => useContext(RoleCtx)!
export const ROLE_HOME: Record<Role, string> = { admin: '/admin', volunteer: '/volunteer', public: '/' }

/* Toasts */
type ToastTone = 'success' | 'info' | 'danger'
interface ToastItem {
  id: number
  title: string
  body?: string
  tone: ToastTone
}
const ToastCtx = createContext<((title: string, opts?: { body?: string; tone?: ToastTone }) => void) | null>(null)
let toastId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t: translate } = useLanguage()
  const [items, setItems] = useState<ToastItem[]>([])
  const dismiss = (id: number) => setItems((xs) => xs.filter((x) => x.id !== id))
  const push = useCallback((title: string, opts?: { body?: string; tone?: ToastTone }) => {
    const id = ++toastId
    setItems((xs) => [...xs, { id, title, body: opts?.body, tone: opts?.tone ?? 'success' }])
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 4200)
  }, [])
  const Icon = { success: CircleCheck, info: Info, danger: TriangleAlert }
  const color = { success: 'text-sage-ink', info: 'text-navy-ink', danger: 'text-rust-ink' }
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="no-print pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
        <AnimatePresence initial={false}>
          {items.map((toast) => {
            const I = Icon[toast.tone]
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40 }}
                className="pointer-events-auto flex items-start gap-3 rounded-[12px] border border-line bg-surface p-3.5 shadow-lift"
              >
                <I className={`mt-0.5 size-5 shrink-0 ${color[toast.tone]}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{translate(toast.title)}</p>
                  {toast.body && <p className="mt-0.5 text-sm text-ink-soft">{translate(toast.body)}</p>}
                </div>
                <button aria-label={translate('Dismiss')} onClick={() => dismiss(toast.id)} className="rounded-md p-1 text-ink-muted hover:bg-surface-2">
                  <X className="size-4" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)!

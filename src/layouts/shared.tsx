import { Link } from 'react-router'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/app/providers'
import { cn } from '@/lib/format'
import { useLanguage } from '@/app/i18n'

export function Logo({ to = '/', compact }: { to?: string; compact?: boolean }) {
  const { t } = useLanguage()
  return (
    <Link to={to} className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap" aria-label={t('YAM Sabah home')}>
      <img src="/yam-logo.png" alt="" aria-hidden="true" className="size-10 shrink-0 rounded-full object-contain" />
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[17px] font-bold tracking-tight">YAM Sabah</span>
          <span className="mt-0.5 hidden text-[10.5px] font-medium tracking-wide text-ink-muted min-[480px]:block">Yayasan Amal Malaysia</span>
        </span>
      )}
    </Link>
  )
}

export function ThemeButton() {
  const { theme, toggle } = useTheme()
  const { t } = useLanguage()
  return (
    <button onClick={toggle} aria-label={t(theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')} title={t(theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')} className="relative grid size-9 place-items-center overflow-hidden rounded-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink">
      <Sun className={cn('absolute size-[18px] transition-all duration-500', theme === 'dark' ? 'translate-y-6 rotate-90 opacity-0' : 'translate-y-0 opacity-100')} />
      <Moon className={cn('absolute size-[18px] transition-all duration-500', theme === 'dark' ? 'translate-y-0 opacity-100' : '-translate-y-6 -rotate-90 opacity-0')} />
    </button>
  )
}

import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Mail, MapPin, Menu, X } from 'lucide-react'
import { PullCordToggle } from '@/components/signature/PullCordToggle'
import { LocalTime } from '@/components/signature/LocalTime'
import { cn } from '@/lib/format'
import { Logo } from './shared'
import { useLanguage } from '@/app/i18n'
import { LanguageToggle } from '@/components/LanguageToggle'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/volunteer-signup', label: 'Register as volunteer' },
  { to: '/login', label: 'Sign in' },
]

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setMenu(false)
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[90] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        {t('Skip to content')}
      </a>
      <PullCordToggle />
      <header className={cn('no-print sticky top-0 z-40 pt-[env(safe-area-inset-top)] transition-all duration-300', scrolled ? 'bg-bg/85 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)] backdrop-blur-md' : 'bg-transparent')}>
        <div className="mx-auto flex h-[64px] max-w-[1240px] items-center gap-2.5 px-4 sm:h-[68px] sm:gap-5 sm:px-5 md:px-8">
          <Logo />
          <nav aria-label={t('Main')} className="hidden flex-1 items-center gap-0.5 lg:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('relative rounded-full px-3 py-1.5 text-[15px] whitespace-nowrap transition-colors', isActive ? 'text-ink' : 'text-ink-soft hover:text-ink')}>
                {({ isActive }) => (
                  <>
                    {t(n.label)}
                    {isActive && <motion.span layoutId="pub-nav" className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-brass" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="mr-9 ml-auto flex shrink-0 items-center gap-2 sm:mr-10 sm:gap-3 md:mr-14">
            <LanguageToggle />
            <div className="hidden min-[1600px]:block">
              <LocalTime />
            </div>
            <button className="grid size-10 place-items-center rounded-full border border-line lg:hidden" aria-label={t(menu ? 'Close menu' : 'Open menu')} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line bg-bg lg:hidden" aria-label={t('Mobile navigation')}>
              <div className="flex flex-col gap-1 px-5 py-4">
                {NAV.map((n) => (
                  <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('rounded-[10px] px-3 py-2.5 font-display text-xl font-semibold', isActive ? 'bg-surface' : 'text-ink-soft')}>
                    {t(n.label)}
                  </NavLink>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main">
        <AnimatePresence mode="wait">
          <motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
            {children ?? <Outlet />}
          </motion.div>
        </AnimatePresence>
      </main>
      <PublicFooter />
    </div>
  )
}

function PublicFooter() {
  const { t } = useLanguage()
  return (
    <footer className="no-print bg-[#1c1a1a] text-[#eeeae4] dark:bg-[#141212]">
      <div className="mx-auto max-w-[1240px] px-5 pt-14 pb-8 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-bold">YAM Sabah</p>
            <p className="mt-1 text-sm text-[#B8B0AA]">{t('Yayasan Amal Malaysia Cawangan Sabah')}</p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#bdb7b0]">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                Lot 275, Bangunan Kedai, Taman Pasir Putih, 88200 Putatan, Sabah
              </li>
              <li className="flex gap-2.5">
                <Mail className="size-4 shrink-0" />
                rafihi@hotmail.com
              </li>
            </ul>
          </div>
          <FooterCol title="Volunteers" links={[['Register as volunteer', '/volunteer-signup'], ['Volunteer sign in', '/login']]} />
          <FooterCol title="Staff" links={[['Administrator sign in', '/login?as=admin']]} />
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-[#B8B0AA] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Yayasan Amal Malaysia Cawangan Sabah. KP14102 prototype with demo data.</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex min-h-[44px] items-center gap-1.5 py-2 text-[#B8B0AA] hover:text-[#eeeae4]">
            {t('Back to top')} <ArrowUp className="size-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  const { t } = useLanguage()
  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.14em] text-[#B8B0AA] uppercase">{t(title)}</p>
      <ul className="mt-3 space-y-1">
        {links.map(([l, to]) => (
          <li key={l}>
            <Link to={to} className="inline-flex min-h-[44px] items-center py-2 text-[15px] font-medium text-[#d8d3cc] hover:text-white">
              {t(l)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

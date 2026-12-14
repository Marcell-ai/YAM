import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { BookUser, ChartColumn, ClipboardCheck, LayoutDashboard, LogOut, Menu, Package, Truck, User, Users, X } from 'lucide-react'
import { ROLE_HOME, useRole } from '@/app/providers'
import { useMe, useStore } from '@/store/store'
import { Avatar } from '@/components/ui/ui'
import { cn } from '@/lib/format'
import { Logo, ThemeButton } from './shared'
import { useLanguage } from '@/app/i18n'
import { LanguageToggle } from '@/components/LanguageToggle'

type Area = 'admin' | 'volunteer'
interface NavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
  count?: number
}

export function AppLayout({ area, children }: { area: Area; children?: ReactNode }) {
  const { t } = useLanguage()
  const { role, volunteerId, setRole } = useRole()
  const { state } = useStore()
  const me = useMe(volunteerId ?? undefined)
  const authenticatedVolunteer = state.volunteers.find((v) => v.id === volunteerId)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [drawer, setDrawer] = useState(false)

  useEffect(() => {
    setDrawer(false)
    window.scrollTo({ top: 0 })
  }, [pathname])

  if (
    role !== area ||
    (area === 'volunteer' &&
      (!authenticatedVolunteer || authenticatedVolunteer.status !== 'Approved'))
  )
    return <Navigate to={`/login?as=${area}`} replace />

  const groups: { title: string; items: NavItem[] }[] =
    area === 'admin'
      ? [
          { title: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: <LayoutDashboard />, end: true }] },
          { title: 'Volunteer Registration', items: [{ to: '/admin/volunteers', label: 'Volunteers', icon: <Users />, count: state.volunteers.filter((v) => v.status === 'Pending').length }] },
          {
            title: 'Aid Distribution',
            items: [
              { to: '/admin/distributions', label: 'Distributions', icon: <Truck />, count: state.distributions.filter((d) => d.status === 'In progress').length },
              { to: '/admin/beneficiaries', label: 'Beneficiaries', icon: <BookUser /> },
              { to: '/admin/aid-items', label: 'Aid categories & items', icon: <Package /> },
              { to: '/admin/reports', label: 'Post-Mission Report', icon: <ChartColumn /> },
            ],
          },
        ]
      : [
          {
            title: 'Sukarelawan',
            items: [
              { to: '/volunteer', label: 'My profile', icon: <User />, end: true },
              { to: '/volunteer/assignments', label: 'My assignments', icon: <ClipboardCheck /> },
            ],
          },
        ]
  const user = area === 'admin' ? { name: 'Marcell Stephen', sub: 'Administrator' } : { name: me.name, sub: `Volunteer · ${me.activity}` }

  const signOut = () => {
    setRole('public')
    navigate('/login')
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[68px] items-center px-5">
        <Logo to={ROLE_HOME[area]} />
      </div>
      <nav aria-label="Sidebar" className="flex-1 space-y-5 overflow-y-auto px-3 pt-3">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">{t(g.title)}</p>
            <div className="space-y-0.5">
              {g.items.map((n) => (
                <SideLink key={n.to} item={n} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-[12px] bg-surface-2/70 p-3">
        <Avatar name={user.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-ink-muted">{area === 'admin' ? t(user.sub) : `${t('Volunteer')} · ${t(me.activity)}`}</p>
        </div>
        <button onClick={signOut} aria-label={t('Sign out')} title={t('Sign out')} className="grid size-8 place-items-center rounded-full text-ink-muted hover:bg-surface hover:text-ink">
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  )

  const current = groups.flatMap((g) => g.items).sort((a, b) => b.to.length - a.to.length).find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))

  return (
    <div className="min-h-screen lg:pl-[260px]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[90] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        {t('Skip to content')}
      </a>
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-line bg-bg-2/70 backdrop-blur lg:block">{sidebar}</aside>
      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="absolute inset-y-0 left-0 w-[272px] bg-bg shadow-lift">
              <button aria-label={t('Close menu')} onClick={() => setDrawer(false)} className="absolute top-4 right-3 grid size-9 place-items-center rounded-full hover:bg-surface-2">
                <X className="size-4" />
              </button>
              {sidebar}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <header className="no-print sticky top-0 z-20 border-b border-line/70 bg-bg/85 backdrop-blur-md">
        <div className="flex h-[68px] items-center gap-3 px-4 md:px-8">
          <button aria-label={t('Open menu')} onClick={() => setDrawer(true)} className="grid size-10 place-items-center rounded-full border border-line lg:hidden">
            <Menu className="size-5" />
          </button>
          <p className="truncate font-display text-lg font-semibold">{current?.label && t(current.label)}</p>
          <div className="ml-auto flex items-center gap-1.5 md:gap-2.5">
            <LanguageToggle />
            <ThemeButton />
            <Avatar name={user.name} size="sm" className="ml-1 hidden sm:grid" />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-[1320px] px-4 py-6 md:px-8 md:py-8">
        <AnimatePresence mode="wait">
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: 'easeOut' }}>
            {children ?? <Outlet />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
function SideLink({ item }: { item: NavItem }) {
  const { t } = useLanguage()
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) => cn('group relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] font-medium transition-colors [&_svg]:size-[18px]', isActive ? 'bg-surface text-ink shadow-soft' : 'text-ink-soft hover:bg-surface/60 hover:text-ink')}
    >
      {({ isActive }) => (
        <>
          {isActive && <motion.span layoutId="side-active" className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-brass" />}
          <span className={cn(isActive ? 'text-ink' : 'text-ink-muted group-hover:text-ink')}>{item.icon}</span>
          <span className="flex-1 truncate">{t(item.label)}</span>
          {!!item.count && <span className={cn('min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold', isActive ? 'bg-primary text-on-primary' : 'bg-surface-2 text-ink-soft')}>{item.count}</span>}
        </>
      )}
    </NavLink>
  )
}

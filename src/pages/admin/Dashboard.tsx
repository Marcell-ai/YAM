import { Link } from 'react-router'
import { ArrowUpRight, BookUser, Package, Truck, UserCheck, Users } from 'lucide-react'
import { Avatar, ButtonLink, Card, CardHeader, PageHeader, Skeleton, Stat, StatusBadge } from '@/components/ui/ui'
import { Donut } from '@/components/ui/charts'
import { useStore } from '@/store/store'
import { useFakeLoading } from '@/lib/hooks'
import { fmtDate, timeAgo } from '@/lib/format'
import { unitsByCategory } from './distributionUtils'

export function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'
}

export function Dashboard() {
  const { state } = useStore()
  const loading = useFakeLoading()
  const pending = state.volunteers.filter((v) => v.status === 'Pending')
  const active = state.volunteers.filter((v) => v.status === 'Approved' && v.activity === 'Active')
  const upcoming = state.distributions.filter((d) => d.status !== 'Completed').sort((a, b) => a.date.localeCompare(b.date))
  const completed = state.distributions.filter((d) => d.status === 'Completed')
  const byCat = unitsByCategory(state, completed)

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={`${greeting()}, Marcell`}
        subtitle={`${pending.length} volunteer applications to review and ${upcoming.length} upcoming distribution activities.`}
        actions={
          <>
            <ButtonLink to="/admin/volunteers?tab=Pending" variant="secondary">
              Review applications
            </ButtonLink>
            <ButtonLink to="/admin/distributions?new=1">New distribution</ButtonLink>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[120px] rounded-[12px]" />)
        ) : (
          <>
            <Stat label="Pending applications" value={pending.length} icon={<UserCheck className="size-4" />} accent="brass" />
            <Stat label="Active volunteers" value={active.length} icon={<Users className="size-4" />} accent="sage" hint={`of ${state.volunteers.filter((v) => v.status === 'Approved').length} approved`} />
            <Stat label="Beneficiaries" value={state.beneficiaries.length} icon={<BookUser className="size-4" />} accent="rust" />
            <Stat label="Upcoming activities" value={upcoming.length} icon={<Truck className="size-4" />} accent="navy" hint={`${completed.length} completed`} />
            <div className="col-span-2 xl:col-span-1">
              <Stat label="Aid items in stock" value={state.items.reduce((s, i) => s + i.quantity, 0).toLocaleString()} icon={<Package className="size-4" />} accent="plum" hint={`${state.items.length} items · ${state.categories.length} categories`} />
            </div>
          </>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title="Upcoming distributions" action={<Link to="/admin/distributions" className="text-sm font-medium text-ink-soft hover:text-ink">View all</Link>} />
          <ul className="p-3">
            {upcoming.map((d) => (
              <li key={d.id}>
                <Link to={`/admin/distributions/${d.id}`} className="group flex items-center gap-4 rounded-[10px] px-2.5 py-3 hover:bg-surface-2/60">
                  <div className="w-14 shrink-0 rounded-[10px] border border-line bg-surface text-center">
                    <p className="pt-1 text-[10px] font-semibold text-ink-muted uppercase">{fmtDate(d.date, { month: 'short' })}</p>
                    <p className="pb-1 font-display text-xl font-bold">{fmtDate(d.date, { day: 'numeric' })}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{d.title}</p>
                    <p className="truncate text-sm text-ink-muted">
                      {d.startTime}–{d.endTime} · {d.location}, {d.district} · {d.volunteers.length} volunteers
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                  <ArrowUpRight className="hidden size-4 text-ink-muted opacity-0 group-hover:opacity-100 sm:block" />
                </Link>
              </li>
            ))}
            {!upcoming.length && <li className="px-3 py-6 text-center text-sm text-ink-muted">No upcoming activities.</li>}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Aid distributed by category" subtitle="Units, completed activities" />
          <div className="p-5 pt-6">
            <Donut data={byCat.filter((x) => x.value)} centerLabel="units" />
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Applications awaiting review" action={<Link to="/admin/volunteers?tab=Pending" className="text-sm font-medium text-ink-soft hover:text-ink">Review</Link>} />
        <ul className="grid gap-1 p-3 md:grid-cols-2">
          {pending.slice(0, 6).map((v) => (
            <li key={v.id}>
              <Link to={`/admin/volunteers?tab=Pending&id=${v.id}`} className="flex items-center gap-3 rounded-[10px] px-2.5 py-2.5 hover:bg-surface-2/60">
                <Avatar name={v.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{v.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {v.district} · {v.skills.slice(0, 2).join(', ')}
                  </p>
                </div>
                <span className="text-xs text-ink-muted">{timeAgo(v.appliedAt)}</span>
              </Link>
            </li>
          ))}
          {!pending.length && <li className="px-3 py-6 text-sm text-ink-muted">No applications waiting.</li>}
        </ul>
      </Card>
    </>
  )
}

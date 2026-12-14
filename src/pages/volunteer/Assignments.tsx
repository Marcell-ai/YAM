import { CalendarDays, Check, ClipboardCheck, Clock, MapPin } from 'lucide-react'
import { useRole, useToast } from '@/app/providers'
import { useLanguage } from '@/app/i18n'
import { Card, EmptyState, PageHeader, StatusBadge, Button } from '@/components/ui/ui'
import { fmtDate } from '@/lib/format'
import { itemOf } from '@/pages/admin/distributionUtils'
import { useStore } from '@/store/store'
import type { Distribution } from '@/types'

export function Assignments() {
  const { t } = useLanguage()
  const { state, actions } = useStore()
  const { volunteerId } = useRole()
  const toast = useToast()
  const volunteer = state.volunteers.find((v) => v.id === volunteerId)
  const canApply = volunteer?.status === 'Approved' && volunteer.activity === 'Active'
  const mine = state.distributions
    .filter((d) => !!volunteerId && d.volunteers.includes(volunteerId))
    .sort((a, b) => a.date.localeCompare(b.date))
  const upcoming = mine.filter((d) => d.status !== 'Completed')
  const past = mine.filter((d) => d.status === 'Completed').reverse()
  const applications = state.distributionApplications.filter(
    (a) => a.volunteerId === volunteerId && a.status === 'Pending',
  )
  const opportunities = state.distributions
    .filter((d) => {
      if (d.status === 'Completed' || !volunteerId || d.volunteers.includes(volunteerId)) return false
      const application = state.distributionApplications.find(
        (a) => a.distributionId === d.id && a.volunteerId === volunteerId,
      )
      return application?.status !== 'Pending' && application?.status !== 'Approved'
    })
    .sort((a, b) => a.date.localeCompare(b.date))

  const ActivityDetails = ({ d }: { d: Distribution }) => (
    <>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-4" /> {fmtDate(d.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-4" /> {d.startTime}–{d.endTime}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-4" /> {d.location}, {d.district}
        </span>
      </div>
      <p className="mt-3 text-sm text-ink-muted">
        Items:{' '}
        {d.items
          .map((x) => {
            const it = itemOf(state, x.itemId)
            return `${x.qty} ${it?.unit ?? ''} ${it?.name ?? ''}`.trim()
          })
          .join(' · ')}
      </p>
    </>
  )

  return (
    <>
      <PageHeader eyebrow="Sukarelawan" title="My assignments" subtitle="Apply to join activities and track your application approvals." />

      <section className="mb-8">
        <h2 className="mb-3 text-xl font-bold">Activities open for applications</h2>
        {opportunities.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {opportunities.map((d) => {
              const previousApplication = state.distributionApplications.find(
                (a) => a.distributionId === d.id && a.volunteerId === volunteerId,
              )
              return (
                <Card key={d.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-ink-muted">{d.code}</p>
                      <h3 className="mt-1 text-lg font-semibold">{d.title}</h3>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                  <ActivityDetails d={d} />
                  <Button
                    className="mt-4"
                    disabled={!canApply}
                    onClick={() => {
                      if (!volunteerId) return
                      actions.applyForDistribution(d.id, volunteerId)
                      toast('Application submitted', { body: 'Your application is awaiting administrator approval.' })
                    }}
                  >
                    <Check className="size-4" />
                    {previousApplication?.status === 'Rejected' ? 'Apply again' : 'Apply for activity'}
                  </Button>
                  {!canApply && (
                    <p className="mt-2 text-xs text-ink-muted">
                      Your volunteer account must be approved and active to apply.
                    </p>
                  )}
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <EmptyState icon={<ClipboardCheck className="size-6" />} title="No activities open" body="New activities will appear here when they are available." />
          </Card>
        )}
      </section>

      {applications.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-bold">Applications awaiting approval</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {applications.map((application) => {
              const d = state.distributions.find((item) => item.id === application.distributionId)
              if (!d) return null
              return (
                <Card key={application.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-ink-muted">{d.code}</p>
                      <h3 className="mt-1 text-lg font-semibold">{d.title}</h3>
                    </div>
                    <StatusBadge status="Pending" />
                  </div>
                  <ActivityDetails d={d} />
                </Card>
              )
            })}
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-3 text-xl font-bold">{t('Upcoming')} · Approved</h2>
        {upcoming.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {upcoming.map((d) => (
              <Card key={d.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">{d.code}</p>
                    <h3 className="mt-1 text-lg font-semibold">{d.title}</h3>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <ActivityDetails d={d} />
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">No approved upcoming activities.</p>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">{t('Completed')}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {past.map((d) => (
              <Card key={d.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">{d.code}</p>
                    <h3 className="mt-1 text-lg font-semibold">{d.title}</h3>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <ActivityDetails d={d} />
              </Card>
            ))}
          </div>
        </section>
      )}
    </>
  )
}

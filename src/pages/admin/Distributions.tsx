import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { CalendarDays, Clock, MapPin, Plus, Truck } from 'lucide-react'
import { Button, Card, EmptyState, PageHeader, SearchInput, Select, StatusBadge, Tabs } from '@/components/ui/ui'
import { MobileItem, MobileList, Table, TableSkeleton, Td, Th, Tr } from '@/components/ui/table'
import { useStore } from '@/store/store'
import { useFakeLoading } from '@/lib/hooks'
import { DISTRICTS } from '@/data/seed'
import { fmtDate } from '@/lib/format'
import type { DistributionStatus } from '@/types'
import { DistributionForm } from './DistributionForm'

type T = DistributionStatus | 'All'

export function Distributions() {
  const { state } = useStore()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const loading = useFakeLoading()
  const [tab, setTab] = useState<T>('All')
  const [q, setQ] = useState('')
  const [district, setDistrict] = useState('')
  const [creating, setCreating] = useState(false)
  useEffect(() => {
    if (params.get('new')) {
      setCreating(true)
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  const rows = useMemo(
    () =>
      state.distributions
        .filter((d) => (tab === 'All' || d.status === tab) && (!district || d.district === district) && (!q || [d.title, d.code, d.location].some((x) => x.toLowerCase().includes(q.toLowerCase()))))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.distributions, tab, district, q],
  )
  const units = (items: { qty: number }[]) => items.reduce((s, x) => s + x.qty, 0)

  return (
    <>
      <PageHeader
        eyebrow="Module 2 · Aid Distribution"
        title="Distribution activities"
        subtitle="Plan activities, review volunteer applications, select beneficiaries, and track progress."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New distribution
          </Button>
        }
      />
      <Tabs className="mb-4" value={tab} onChange={setTab} tabs={(['All', 'Planned', 'In progress', 'Completed'] as T[]).map((t) => ({ value: t, label: t, count: t === 'All' ? state.distributions.length : state.distributions.filter((d) => d.status === t).length }))} />
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-[1.6fr_1fr]">
          <SearchInput aria-label="Search activities" placeholder="Search title, code, location…" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select aria-label="District" value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">All districts</option>
            {DISTRICTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : !rows.length ? (
          <EmptyState icon={<Truck className="size-6" />} title="No activities found" action={<Button onClick={() => setCreating(true)}>New distribution</Button>} />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Activity</Th>
                  <Th>Date & time</Th>
                  <Th>Location</Th>
                  <Th className="text-right">Items</Th>
                  <Th className="text-right">Volunteers</Th>
                  <Th className="text-right">Beneficiaries</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <Tr key={d.id} onClick={() => navigate(`/admin/distributions/${d.id}`)}>
                    <Td>
                      <p className="font-semibold">{d.title}</p>
                      <p className="text-xs text-ink-muted">{d.code}</p>
                    </Td>
                    <Td className="whitespace-nowrap text-ink-soft">
                      {fmtDate(d.date)}
                      <span className="block text-xs text-ink-muted">
                        {d.startTime}–{d.endTime}
                      </span>
                    </Td>
                    <Td className="text-ink-soft">
                      {d.location}
                      <span className="block text-xs text-ink-muted">{d.district}</span>
                    </Td>
                    <Td className="text-right tabular-nums">{units(d.items)} units</Td>
                    <Td className="text-right tabular-nums">
                      {d.volunteers.length}
                      {state.distributionApplications.filter((a) => a.distributionId === d.id && a.status === 'Pending').length > 0 && (
                        <span className="ml-1 text-xs text-brass-ink">
                          +{state.distributionApplications.filter((a) => a.distributionId === d.id && a.status === 'Pending').length} pending
                        </span>
                      )}
                    </Td>
                    <Td className="text-right tabular-nums">{d.beneficiaries.length}</Td>
                    <Td>
                      <StatusBadge status={d.status} />
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <MobileList>
              {rows.map((d) => (
                <MobileItem key={d.id} onClick={() => navigate(`/admin/distributions/${d.id}`)}>
                  <div className="flex justify-between gap-3">
                    <p className="font-semibold">{d.title}</p>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3" />
                      {fmtDate(d.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {d.startTime}–{d.endTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3" />
                      {d.district}
                    </span>
                  </p>
                </MobileItem>
              ))}
            </MobileList>
          </>
        )}
      </Card>
      <DistributionForm open={creating} onClose={() => setCreating(false)} onSaved={(d) => navigate(`/admin/distributions/${d.id}`)} />
    </>
  )
}

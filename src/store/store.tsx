import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { DEMO_VOLUNTEER_ID, SEED_CATEGORIES, seedBeneficiaries, seedDistributions, seedItems, seedVolunteers } from '@/data/seed'
import type { PasswordCredential } from '@/lib/credentials'
import type { AidItem, Beneficiary, Distribution, DistributionApplication, DistributionStatus, Volunteer } from '@/types'

export interface State {
  volunteers: Volunteer[]
  categories: string[]
  items: AidItem[]
  beneficiaries: Beneficiary[]
  distributions: Distribution[]
  distributionApplications: DistributionApplication[]
  credentials: Record<string, PasswordCredential>
}

const initial: State = {
  volunteers: seedVolunteers,
  categories: SEED_CATEGORIES,
  items: seedItems,
  beneficiaries: seedBeneficiaries,
  distributions: seedDistributions,
  distributionApplications: [],
  credentials: {},
}

let counter = 100
const uid = (p: string) => `${p}-${++counter}`

export type NewVolunteer = Omit<Volunteer, 'id' | 'status' | 'activity' | 'appliedAt' | 'rejectReason'>

function useActions(setState: React.Dispatch<React.SetStateAction<State>>) {
  return useMemo(
    () => ({
      /* Module 1: Volunteer Registration */
      registerVolunteer(input: NewVolunteer, credential: PasswordCredential) {
        const id = uid('v')
        const appliedAt = new Date().toISOString()
        setState((s) => ({
          ...s,
          volunteers: [{ ...input, id, status: 'Pending', activity: 'Inactive', appliedAt }, ...s.volunteers],
          credentials: { ...s.credentials, [id]: credential },
        }))
      },
      reviewVolunteer(id: string, decision: 'Approved' | 'Rejected', reason?: string) {
        setState((s) => ({
          ...s,
          volunteers: s.volunteers.map((v) => (v.id === id ? { ...v, status: decision, activity: decision === 'Approved' ? 'Active' : 'Inactive', rejectReason: decision === 'Rejected' ? reason : undefined } : v)),
        }))
      },
      setActivity(id: string, activity: Volunteer['activity']) {
        setState((s) => ({ ...s, volunteers: s.volunteers.map((v) => (v.id === id ? { ...v, activity } : v)) }))
      },
      updateVolunteer(id: string, patch: Partial<Volunteer>) {
        setState((s) => ({ ...s, volunteers: s.volunteers.map((v) => (v.id === id ? { ...v, ...patch } : v)) }))
      },

      /* Module 2: Aid Distribution */
      addCategory(name: string) {
        setState((s) => (s.categories.includes(name) ? s : { ...s, categories: [...s.categories, name] }))
      },
      removeCategory(name: string) {
        setState((s) => ({ ...s, categories: s.categories.filter((c) => c !== name) }))
      },
      saveItem(item: AidItem) {
        setState((s) => {
          const exists = s.items.some((i) => i.id === item.id)
          return { ...s, items: exists ? s.items.map((i) => (i.id === item.id ? item : i)) : [...s.items, { ...item, id: item.id || uid('i') }] }
        })
      },
      deleteItem(id: string) {
        setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }))
      },
      saveBeneficiary(b: Beneficiary) {
        setState((s) => {
          const exists = s.beneficiaries.some((x) => x.id === b.id)
          return { ...s, beneficiaries: exists ? s.beneficiaries.map((x) => (x.id === b.id ? b : x)) : [{ ...b, id: b.id || uid('b') }, ...s.beneficiaries] }
        })
      },
      deleteBeneficiary(id: string) {
        setState((s) => ({
          ...s,
          beneficiaries: s.beneficiaries.filter((b) => b.id !== id),
          distributions: s.distributions.map((d) => ({ ...d, beneficiaries: d.beneficiaries.filter((x) => x !== id) })),
        }))
      },
      newDistributionId: () => uid('d'),
      saveDistribution(d: Distribution) {
        setState((s) => {
          const exists = s.distributions.some((x) => x.id === d.id)
          return { ...s, distributions: exists ? s.distributions.map((x) => (x.id === d.id ? d : x)) : [d, ...s.distributions] }
        })
      },
      applyForDistribution(distributionId: string, volunteerId: string) {
        const appliedAt = new Date().toISOString()
        const applicationId = uid('da')
        setState((s) => {
          const distribution = s.distributions.find((d) => d.id === distributionId)
          const volunteer = s.volunteers.find((v) => v.id === volunteerId)
          if (
            !distribution ||
            distribution.status === 'Completed' ||
            distribution.volunteers.includes(volunteerId) ||
            volunteer?.status !== 'Approved' ||
            volunteer.activity !== 'Active'
          ) return s

          const existing = s.distributionApplications.find(
            (a) => a.distributionId === distributionId && a.volunteerId === volunteerId,
          )
          if (existing?.status === 'Pending' || existing?.status === 'Approved') return s
          const application: DistributionApplication = existing
            ? { ...existing, status: 'Pending', appliedAt }
            : { id: applicationId, distributionId, volunteerId, status: 'Pending', appliedAt }
          return {
            ...s,
            distributionApplications: existing
              ? s.distributionApplications.map((a) => (a.id === existing.id ? application : a))
              : [application, ...s.distributionApplications],
          }
        })
      },
      reviewDistributionApplication(applicationId: string, decision: 'Approved' | 'Rejected') {
        setState((s) => {
          const application = s.distributionApplications.find((a) => a.id === applicationId)
          if (!application || application.status !== 'Pending') return s
          const distribution = s.distributions.find((d) => d.id === application.distributionId)
          const volunteer = s.volunteers.find((v) => v.id === application.volunteerId)
          if (!distribution) return s
          if (decision === 'Approved' && (distribution.status === 'Completed' || volunteer?.status !== 'Approved' || volunteer.activity !== 'Active')) return s

          return {
            ...s,
            distributions: decision === 'Approved'
              ? s.distributions.map((d) => d.id === distribution.id && !d.volunteers.includes(application.volunteerId)
                ? { ...d, volunteers: [...d.volunteers, application.volunteerId] }
                : d)
              : s.distributions,
            distributionApplications: s.distributionApplications.map((a) =>
              a.id === applicationId ? { ...a, status: decision } : a,
            ),
          }
        })
      },
      deleteDistribution(id: string) {
        setState((s) => ({
          ...s,
          distributions: s.distributions.filter((d) => d.id !== id),
          distributionApplications: s.distributionApplications.filter((a) => a.distributionId !== id),
        }))
      },
      /** Completing an activity deducts its item quantities from stock (once). */
      setDistributionStatus(id: string, status: DistributionStatus) {
        setState((s) => {
          const d = s.distributions.find((x) => x.id === id)
          if (!d) return s
          const deduct = status === 'Completed' && !d.stockDeducted
          return {
            ...s,
            items: deduct ? s.items.map((i) => ({ ...i, quantity: Math.max(0, i.quantity - (d.items.find((x) => x.itemId === i.id)?.qty ?? 0)) })) : s.items,
            distributions: s.distributions.map((x) => (x.id === id ? { ...x, status, stockDeducted: x.stockDeducted || deduct } : x)),
          }
        })
      },
    }),
    [setState],
  )
}

type Actions = ReturnType<typeof useActions>
const StoreCtx = createContext<{ state: State; actions: Actions } | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initial)
  const actions = useActions(setState)
  const value = useMemo(() => ({ state, actions }), [state, actions])
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export function useMe(id?: string) {
  const { state } = useStore()
  return state.volunteers.find((v) => v.id === id) ?? state.volunteers.find((v) => v.id === DEMO_VOLUNTEER_ID)!
}

/** Stock not yet committed to planned / in-progress activities. */
export function available(state: State, itemId: string, exceptDistributionId?: string) {
  const item = state.items.find((i) => i.id === itemId)
  if (!item) return 0
  const reserved = state.distributions
    .filter((d) => !d.stockDeducted && d.id !== exceptDistributionId)
    .reduce((s, d) => s + (d.items.find((x) => x.itemId === itemId)?.qty ?? 0), 0)
  return item.quantity - reserved
}

export { DEMO_VOLUNTEER_ID }

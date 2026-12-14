import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Field, IconButton, Input, Select, Textarea } from '@/components/ui/ui'
import { Modal } from '@/components/ui/overlay'
import { available, useStore } from '@/store/store'
import { useToast } from '@/app/providers'
import { DISTRICTS } from '@/data/seed'
import type { Distribution } from '@/types'
import { nextCode } from './distributionUtils'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Create or edit a distribution activity: date, time, location and the list of items with quantities. */
export function DistributionForm({ open, onClose, initial, onSaved }: { open: boolean; onClose: () => void; initial?: Distribution; onSaved?: (d: Distribution) => void }) {
  const { state, actions } = useStore()
  const toast = useToast()
  const blank = (): Distribution => ({ id: '', code: nextCode(state), title: '', date: today(), startTime: '09:00', endTime: '13:00', location: '', district: '', status: 'Planned', items: [{ itemId: '', qty: 1 }], volunteers: [], beneficiaries: [], notes: '', stockDeducted: false })
  const [f, setF] = useState<Distribution>(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [lastOpen, setLastOpen] = useState(false)
  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      setF(initial ? { ...initial, items: initial.items.length ? initial.items : [{ itemId: '', qty: 1 }] } : blank())
      setErrors({})
    }
  }
  const set = <K extends keyof Distribution>(k: K, v: Distribution[K]) => setF((x) => ({ ...x, [k]: v }))
  const setRow = (i: number, patch: Partial<Distribution['items'][number]>) => set('items', f.items.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  const save = () => {
    const e: Record<string, string> = {}
    if (f.title.trim().length < 4) e.title = 'Give the activity a clear title.'
    if (!f.date) e.date = 'Choose a date.'
    if (!f.startTime || !f.endTime) e.time = 'Enter start and end time.'
    else if (f.endTime <= f.startTime) e.time = 'End time must be after start time.'
    if (!f.location.trim()) e.location = 'Enter the location.'
    if (!f.district) e.district = 'Choose a district.'
    const rows = f.items.filter((r) => r.itemId)
    if (!rows.length) e.items = 'Add at least one item.'
    else if (new Set(rows.map((r) => r.itemId)).size !== rows.length) e.items = 'Each item can only be listed once.'
    else {
      const over = rows.find((r) => r.qty < 1 || r.qty > available(state, r.itemId, f.id || undefined))
      if (over) {
        const it = state.items.find((i) => i.id === over.itemId)
        e.items = over.qty < 1 ? 'Quantities must be at least 1.' : `Only ${available(state, over.itemId, f.id || undefined)} ${it?.unit} of ${it?.name} available.`
      }
    }
    setErrors(e)
    if (Object.keys(e).length) return
    const d: Distribution = { ...f, id: f.id || actions.newDistributionId(), title: f.title.trim(), location: f.location.trim(), items: rows }
    actions.saveDistribution(d)
    toast(initial ? 'Activity updated' : 'Activity created', { body: `${d.code} ${d.title}` })
    onSaved?.(d)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={initial ? `Edit ${initial.code}` : 'New distribution activity'}
      subtitle="Volunteers apply to activities; review their applications on the activity page."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{initial ? 'Save changes' : 'Create activity'}</Button>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Activity title" required error={errors.title} className="sm:col-span-2">
          {(id) => <Input id={id} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Papar flood food aid" aria-invalid={!!errors.title} />}
        </Field>
        <Field label="Date" required error={errors.date}>
          {(id) => <Input id={id} type="date" value={f.date} onChange={(e) => set('date', e.target.value)} aria-invalid={!!errors.date} />}
        </Field>
        <Field label="Time" required error={errors.time}>
          {(id) => (
            <div className="flex items-center gap-2">
              <Input id={id} type="time" aria-label="Start time" value={f.startTime} onChange={(e) => set('startTime', e.target.value)} aria-invalid={!!errors.time} />
              <span className="text-ink-muted">to</span>
              <Input type="time" aria-label="End time" value={f.endTime} onChange={(e) => set('endTime', e.target.value)} aria-invalid={!!errors.time} />
            </div>
          )}
        </Field>
        <Field label="Location" required error={errors.location}>
          {(id) => <Input id={id} value={f.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Dewan Serbaguna Kg. Kawang" aria-invalid={!!errors.location} />}
        </Field>
        <Field label="District" required error={errors.district}>
          {(id) => (
            <Select id={id} value={f.district} onChange={(e) => set('district', e.target.value)} aria-invalid={!!errors.district}>
              <option value="">Choose district</option>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Select>
          )}
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-[13px] font-medium text-ink-soft">
            Items and quantities <span className="text-rust-ink">*</span>
          </legend>
          <div className="space-y-2">
            {f.items.map((r, i) => {
              const it = state.items.find((x) => x.id === r.itemId)
              return (
                <div key={i} className="flex items-center gap-2">
                  <Select aria-label={`Item ${i + 1}`} value={r.itemId} onChange={(e) => setRow(i, { itemId: e.target.value })} className="flex-1">
                    <option value="">Choose item</option>
                    {state.categories.map((c) => (
                      <optgroup key={c} label={c}>
                        {state.items
                          .filter((x) => x.category === c)
                          .map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.name} ({available(state, x.id, f.id || undefined)} {x.unit} available)
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </Select>
                  <Input aria-label={`Quantity ${i + 1}`} type="number" min={1} value={r.qty} onChange={(e) => setRow(i, { qty: Number(e.target.value) })} className="w-24" />
                  <span className="w-12 text-xs text-ink-muted">{it?.unit}</span>
                  <IconButton label="Remove item" type="button" onClick={() => set('items', f.items.filter((_, j) => j !== i))} disabled={f.items.length === 1} className="disabled:opacity-30">
                    <X className="size-4" />
                  </IconButton>
                </div>
              )
            })}
          </div>
          {errors.items && <p className="mt-1.5 text-xs font-medium text-rust-ink">{errors.items}</p>}
          <Button type="button" size="sm" variant="secondary" className="mt-3" onClick={() => set('items', [...f.items, { itemId: '', qty: 1 }])}>
            <Plus className="size-4" /> Add item
          </Button>
        </fieldset>
        <Field label="Notes" className="sm:col-span-2">
          {(id) => <Textarea id={id} rows={2} value={f.notes} onChange={(e) => set('notes', e.target.value)} />}
        </Field>
      </div>
    </Modal>
  )
}

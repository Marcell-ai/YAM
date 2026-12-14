import { useMemo, useState } from 'react'
import { Package, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Button, Card, CardHeader, EmptyState, Field, Input, PageHeader, SearchInput, Select, Tabs } from '@/components/ui/ui'
import { Confirm, Modal } from '@/components/ui/overlay'
import { MobileList, Table, TableSkeleton, Td, Th, Tr } from '@/components/ui/table'
import { available, useStore } from '@/store/store'
import { useToast } from '@/app/providers'
import { useFakeLoading } from '@/lib/hooks'
import type { AidItem } from '@/types'

export function AidItems() {
  const { state, actions } = useStore()
  const toast = useToast()
  const loading = useFakeLoading()
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [newCat, setNewCat] = useState('')
  const [editing, setEditing] = useState<AidItem | 'new' | null>(null)
  const [deleting, setDeleting] = useState<AidItem | null>(null)
  const items = useMemo(() => state.items.filter((i) => (cat === 'All' || i.category === cat) && (!q || i.name.toLowerCase().includes(q.toLowerCase()))), [state.items, cat, q])
  const used = (id: string) => state.distributions.some((d) => d.items.some((x) => x.itemId === id))

  return (
    <>
      <PageHeader
        eyebrow="Module 2 · Aid Distribution"
        title="Aid categories & items"
        subtitle="Allocations reduce available stock immediately; on-hand quantities are deducted when an activity is completed."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus className="size-4" /> Add item
          </Button>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Card>
          <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
            <Tabs value={cat} onChange={setCat} tabs={['All', ...state.categories].map((c) => ({ value: c, label: c, count: c === 'All' ? state.items.length : state.items.filter((i) => i.category === c).length }))} />
            <SearchInput aria-label="Search items" placeholder="Search items…" value={q} onChange={(e) => setQ(e.target.value)} className="lg:ml-auto lg:w-56" />
          </div>
          {loading ? (
            <TableSkeleton />
          ) : !items.length ? (
            <EmptyState icon={<Package className="size-6" />} title="No items" body="Add an aid item to this category." action={<Button onClick={() => setEditing('new')}>Add item</Button>} />
          ) : (
            <>
              <Table>
                <thead>
                  <tr>
                    <Th>Item</Th>
                    <Th>Category</Th>
                    <Th className="text-right">In stock</Th>
                    <Th className="text-right">Reserved</Th>
                    <Th className="text-right">Available</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => {
                    const avail = available(state, i.id)
                    return (
                      <Tr key={i.id}>
                        <Td className="font-semibold">{i.name}</Td>
                        <Td className="text-ink-soft">{i.category}</Td>
                        <Td className="text-right tabular-nums">
                          {i.quantity} <span className="text-ink-muted">{i.unit}</span>
                        </Td>
                        <Td className="text-right tabular-nums text-ink-muted">{i.quantity - avail}</Td>
                        <Td className={`text-right font-semibold tabular-nums ${avail < 0 ? 'text-rust-ink' : ''}`}>{avail}</Td>
                        <Td className="text-right whitespace-nowrap">
                          <Button size="sm" variant="ghost" onClick={() => setEditing(i)} aria-label={`Edit ${i.name}`}>
                            <Pencil className="size-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setDeleting(i)} aria-label={`Delete ${i.name}`}>
                            <Trash2 className="size-4" />
                          </Button>
                        </Td>
                      </Tr>
                    )
                  })}
                </tbody>
              </Table>
              <MobileList>
                {items.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <button className="min-w-0 text-left" onClick={() => setEditing(i)}>
                      <p className="truncate font-semibold">{i.name}</p>
                      <p className="text-xs text-ink-muted">
                        {i.category} · available {available(state, i.id)}
                      </p>
                    </button>
                    <span className="font-semibold tabular-nums">
                      {i.quantity} {i.unit}
                    </span>
                  </li>
                ))}
              </MobileList>
            </>
          )}
        </Card>
        <Card className="h-fit">
          <CardHeader title="Aid categories" subtitle="e.g. food packs, clothing, medical supplies" />
          <div className="flex flex-wrap gap-2 p-5">
            {state.categories.map((c) => {
              const count = state.items.filter((i) => i.category === c).length
              return (
                <span key={c} className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface-2/50 pr-1.5 pl-3 text-sm">
                  {c} <span className="text-xs text-ink-muted">{count}</span>
                  <button
                    aria-label={`Remove ${c}`}
                    title={count ? 'Move or delete its items first' : `Remove ${c}`}
                    disabled={count > 0}
                    className="rounded-full p-1 text-ink-muted hover:bg-surface hover:text-rust-ink disabled:opacity-30"
                    onClick={() => {
                      actions.removeCategory(c)
                      if (cat === c) setCat('All')
                      toast(`${c} removed`, { tone: 'info' })
                    }}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )
            })}
          </div>
          <form
            className="flex gap-2 border-t border-line p-4"
            onSubmit={(e) => {
              e.preventDefault()
              const c = newCat.trim()
              if (!c) return
              if (state.categories.some((x) => x.toLowerCase() === c.toLowerCase())) return toast('That category already exists', { tone: 'danger' })
              actions.addCategory(c)
              setNewCat('')
              toast(`${c} added`)
            }}
          >
            <Input aria-label="New category" placeholder="New category" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
            <Button type="submit" variant="secondary" disabled={!newCat.trim()}>
              <Plus className="size-4" /> Add
            </Button>
          </form>
        </Card>
      </div>
      <ItemForm open={!!editing} initial={editing === 'new' ? undefined : (editing ?? undefined)} defaultCategory={cat === 'All' ? state.categories[0] : cat} onClose={() => setEditing(null)} />
      <Confirm
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        body={deleting && used(deleting.id) ? 'This item is used in distribution records, so it cannot be deleted. Set its quantity to 0 instead.' : 'The item record will be removed.'}
        confirmLabel={deleting && used(deleting.id) ? 'OK' : 'Delete'}
        onConfirm={() => {
          if (deleting && !used(deleting.id)) {
            actions.deleteItem(deleting.id)
            toast('Item deleted', { tone: 'danger' })
          }
          setDeleting(null)
        }}
      />
    </>
  )
}

function ItemForm({ open, initial, defaultCategory, onClose }: { open: boolean; initial?: AidItem; defaultCategory?: string; onClose: () => void }) {
  const { state, actions } = useStore()
  const toast = useToast()
  const [f, setF] = useState<AidItem>({ id: '', name: '', category: '', unit: 'packs', quantity: 0 })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [lastOpen, setLastOpen] = useState(false)
  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      setF(initial ?? { id: '', name: '', category: defaultCategory ?? '', unit: 'packs', quantity: 0 })
      setErrors({})
    }
  }
  const save = () => {
    const e: Record<string, string> = {}
    if (f.name.trim().length < 2) e.name = 'Enter the item name.'
    if (!f.category) e.category = 'Choose a category.'
    if (!f.unit.trim()) e.unit = 'Enter a unit.'
    if (!Number.isFinite(f.quantity) || f.quantity < 0) e.quantity = 'Quantity cannot be negative.'
    setErrors(e)
    if (Object.keys(e).length) return
    actions.saveItem({ ...f, name: f.name.trim(), unit: f.unit.trim() })
    toast(initial ? 'Item updated' : 'Item added', { body: `${f.name} · ${f.quantity} ${f.unit}` })
    onClose()
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={initial ? 'Edit aid item' : 'Add aid item'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{initial ? 'Save changes' : 'Add item'}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Item name" required error={errors.name} className="sm:col-span-2">
          {(id) => <Input id={id} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!errors.name} placeholder="e.g. Dry food pack" />}
        </Field>
        <Field label="Category" required error={errors.category} className="sm:col-span-2">
          {(id) => (
            <Select id={id} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-invalid={!!errors.category}>
              <option value="">Choose category</option>
              {state.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Quantity in stock" error={errors.quantity}>
          {(id) => <Input id={id} type="number" min={0} value={f.quantity} onChange={(e) => setF({ ...f, quantity: Number(e.target.value) })} aria-invalid={!!errors.quantity} />}
        </Field>
        <Field label="Unit" required error={errors.unit}>
          {(id) => <Input id={id} value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} aria-invalid={!!errors.unit} placeholder="packs, sets, kits" />}
        </Field>
      </div>
    </Modal>
  )
}

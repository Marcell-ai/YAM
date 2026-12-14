import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, LoaderCircle, Search } from 'lucide-react'
import { cn, initials } from '@/lib/format'
import type { Tone } from '@/types'
import { localizeNode, useLanguage } from '@/app/i18n'

/* Buttons */
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(
    'group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[background-color,color,transform,box-shadow,border-color] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
    size === 'sm' && 'h-8 px-3.5 text-[13px]',
    size === 'md' && 'h-10 px-5 text-sm',
    size === 'lg' && 'h-12 px-6 text-[15px]',
    variant === 'primary' && 'bg-primary text-on-primary shadow-soft hover:shadow-lift',
    variant === 'secondary' && 'border border-line bg-surface/60 text-ink hover:bg-surface hover:border-ink-muted/50',
    variant === 'ghost' && 'text-ink-soft hover:bg-surface-2 hover:text-ink',
    variant === 'danger' && 'bg-rust text-white shadow-soft hover:brightness-110',
    className,
  )
}

function ArrowChip({ size }: { size: Size }) {
  return (
    <span
      className={cn(
        '-mr-2.5 grid place-items-center rounded-full bg-on-primary text-primary transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-rotate-45',
        size === 'lg' ? 'size-8' : size === 'md' ? 'size-7' : 'size-6',
      )}
    >
      <ArrowRight className="size-3.5" />
    </span>
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  arrow?: boolean
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', loading, arrow, className, children, disabled, ...rest }, ref) {
  const { t } = useLanguage()
  return (
    <button ref={ref} className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest} aria-label={rest['aria-label'] ? t(rest['aria-label']) : undefined} title={rest.title ? t(rest.title) : undefined}>
      {loading && <LoaderCircle className="size-4 animate-spin" />}
      {localizeNode(children, t)}
      {arrow && variant === 'primary' && <ArrowChip size={size} />}
    </button>
  )
})

export function ButtonLink({ variant = 'primary', size = 'md', arrow, className, children, ...rest }: LinkProps & { variant?: Variant; size?: Size; arrow?: boolean }) {
  const { t } = useLanguage()
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {localizeNode(children, t)}
      {arrow && variant === 'primary' && <ArrowChip size={size} />}
    </Link>
  )
}

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  const { t } = useLanguage()
  const translatedLabel = t(label)
  return (
    <button aria-label={translatedLabel} title={translatedLabel} className={cn('relative grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink', className)} {...rest}>
      {localizeNode(children, t)}
    </button>
  )
}

/* Form fields */
const fieldBase =
  'w-full rounded-[10px] border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors outline-none focus:border-ink focus:ring-4 focus:ring-brass/25 disabled:opacity-60 aria-[invalid=true]:border-rust aria-[invalid=true]:ring-rust/15'

export function Field({ label, hint, error, required, children, id, className }: { label: string; hint?: string; error?: string; required?: boolean; children: (id: string) => ReactNode; id?: string; className?: string }) {
  const { t } = useLanguage()
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={fid} className="text-[13px] font-medium text-ink-soft">
        {t(label)}
        {required && <span className="ml-0.5 text-rust-ink">*</span>}
      </label>
      {children(fid)}
      {error ? <p className="text-xs font-medium text-rust-ink">{t(error)}</p> : hint ? <p className="text-xs text-ink-muted">{t(hint)}</p> : null}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, placeholder, title, 'aria-label': ariaLabel, ...rest }, ref) {
  const { t } = useLanguage()
  return <input ref={ref} className={cn(fieldBase, 'h-10', className)} placeholder={placeholder ? t(placeholder) : placeholder} title={title ? t(title) : title} aria-label={ariaLabel ? t(ariaLabel) : ariaLabel} {...rest} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, placeholder, title, 'aria-label': ariaLabel, ...rest }, ref) {
  const { t } = useLanguage()
  return <textarea ref={ref} className={cn(fieldBase, 'min-h-24 py-2.5', className)} placeholder={placeholder ? t(placeholder) : placeholder} title={title ? t(title) : title} aria-label={ariaLabel ? t(ariaLabel) : ariaLabel} {...rest} />
})

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...rest }, ref) {
  const { t } = useLanguage()
  return (
    <div className={cn('relative', className)}>
      <select ref={ref} className={cn(fieldBase, 'h-10 appearance-none pr-9')} {...rest}>
        {localizeNode(children, t)}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" />
    </div>
  )
})

export function SearchInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  const { t } = useLanguage()
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
      <input type="search" className={cn(fieldBase, 'h-10 pl-9')} {...rest} placeholder={rest.placeholder ? t(rest.placeholder) : rest.placeholder} aria-label={rest['aria-label'] ? t(rest['aria-label']) : rest['aria-label']} />
    </div>
  )
}

export function Checkbox({ label, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  const { t } = useLanguage()
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <input type="checkbox" className="size-4 cursor-pointer rounded accent-[var(--ink)]" {...rest} />
      {localizeNode(label, t)}
    </label>
  )
}

export function Radio({ label, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  const { t } = useLanguage()
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <input type="radio" className="size-4 cursor-pointer accent-[var(--ink)]" {...rest} />
      {localizeNode(label, t)}
    </label>
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const { t } = useLanguage()
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-3 text-sm">
      <span className={cn('relative h-6 w-11 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-surface-2 ring-1 ring-line')}>
        <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full shadow transition-transform duration-200', checked ? 'translate-x-5 bg-on-primary' : 'bg-surface')} />
      </span>
      {t(label)}
    </button>
  )
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  const { t } = useLanguage()
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn('h-8 rounded-full border px-3.5 text-[13px] font-medium transition-colors', active ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-ink-soft hover:border-ink-muted/60 hover:text-ink')}
    >
      {localizeNode(children, t)}
    </button>
  )
}

/* Badges */
const toneClass: Record<Tone, string> = {
  success: 'bg-sage/18 text-sage-ink',
  warning: 'bg-brass/22 text-brass-ink',
  danger: 'bg-rust/14 text-rust-ink',
  info: 'bg-navy/14 text-navy-ink',
  neutral: 'bg-plum/14 text-plum-ink',
  live: 'bg-live/15 text-sage-ink',
}
const dotClass: Record<Tone, string> = { success: 'bg-sage', warning: 'bg-brass', danger: 'bg-rust', info: 'bg-navy', neutral: 'bg-plum', live: 'bg-live' }

export function Badge({ tone = 'neutral', dot, children, className }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  const { t } = useLanguage()
  return (
    <span className={cn('inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap', toneClass[tone], className)}>
      {dot && <span className={cn('size-1.5 rounded-full', dotClass[tone], tone === 'live' && 'animate-pulse')} />}
      {localizeNode(children, t)}
    </span>
  )
}

export const statusTone: Record<string, Tone> = {
  Pending: 'warning',
  'Pending review': 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Active: 'live',
  Inactive: 'neutral',
  Eligible: 'success',
  Ineligible: 'danger',
  Planned: 'info',
  'In progress': 'live',
  Completed: 'neutral',
}
export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={statusTone[status] ?? 'neutral'} dot>
    {status}
  </Badge>
)

/* Surfaces */
export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const { t } = useLanguage()
  return (
    <div className={cn('rounded-[12px] border border-line/70 bg-surface shadow-soft', className)} {...rest} aria-label={rest['aria-label'] ? t(rest['aria-label']) : undefined}>
      {localizeNode(children, t)}
    </div>
  )
}

export function CardHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5">
      <div>
        <h3 className="text-[17px] font-semibold">{localizeNode(title, t)}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-ink-muted">{localizeNode(subtitle, t)}</p>}
      </div>
      {localizeNode(action, t)}
    </div>
  )
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
            <span className="h-px w-5 bg-brass" />
            {eyebrow && t(eyebrow)}
          </p>
        )}
        <h1 className="text-3xl font-bold md:text-[34px]">{localizeNode(title, t)}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[15px] text-ink-soft">{localizeNode(subtitle, t)}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{localizeNode(actions, t)}</div>}
    </div>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; className?: string }) {
  const { t: translate } = useLanguage()
  return (
    <div role="tablist" className={cn('inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface-2/60 p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn('flex h-8 items-center gap-2 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors', value === t.value ? 'bg-surface text-ink shadow-soft' : 'text-ink-muted hover:text-ink')}
        >
          {translate(t.label)}
          {t.count !== undefined && <span className={cn('rounded-full px-1.5 text-[11px]', value === t.value ? 'bg-surface-2' : 'bg-surface/70')}>{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

const AV = ['bg-navy', 'bg-plum', 'bg-sage', 'bg-rust']
export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const idx = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AV.length
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold text-white',
        AV[idx],
        size === 'sm' && 'size-7 text-[11px]',
        size === 'md' && 'size-9 text-xs',
        size === 'lg' && 'size-12 text-sm',
        size === 'xl' && 'size-20 text-2xl font-display',
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body?: string; action?: ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-full bg-surface-2 text-ink-muted">{icon}</div>
      <p className="font-display text-lg font-semibold">{t(title)}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-ink-muted">{t(body)}</p>}
      {action && <div className="mt-5">{localizeNode(action, t)}</div>}
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-md bg-surface-2', className)} />

export function Stat({ label, value, delta, icon, accent = 'navy', hint }: { label: string; value: ReactNode; delta?: string; icon: ReactNode; accent?: 'navy' | 'plum' | 'sage' | 'rust' | 'brass'; hint?: string }) {
  const { t } = useLanguage()
  const chip = { navy: 'bg-navy/12 text-navy-ink', plum: 'bg-plum/14 text-plum-ink', sage: 'bg-sage/18 text-sage-ink', rust: 'bg-rust/14 text-rust-ink', brass: 'bg-brass/22 text-brass-ink' }[accent]
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink-muted">{t(label)}</p>
        <span className={cn('grid size-9 place-items-center rounded-full', chip)}>{icon}</span>
      </div>
      <p className="mt-3 font-display text-[28px] leading-none font-bold tracking-tight whitespace-nowrap">{value}</p>
      {(delta || hint) && (
        <p className="mt-2 text-xs text-ink-muted">
          {delta && <span className="mr-1 font-semibold text-sage-ink">{t(delta)}</span>}
          {hint && t(hint)}
        </p>
      )}
    </Card>
  )
}

export function Pagination({ page, pages, onChange, total, label = 'results' }: { page: number; pages: number; onChange: (p: number) => void; total: number; label?: string }) {
  const { t } = useLanguage()
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-ink-muted">
      <span>
        {total} {t(label)}
      </span>
      <div className="flex items-center gap-1">
        <IconButton label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} className="disabled:opacity-40">
          <ChevronLeft className="size-4" />
        </IconButton>
        <span className="px-2 tabular-nums">
          {page} / {Math.max(1, pages)}
        </span>
        <IconButton label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)} className="disabled:opacity-40">
          <ChevronRight className="size-4" />
        </IconButton>
      </div>
    </div>
  )
}

export function Progress({ value, max, tone = 'ink' }: { value: number; max: number; tone?: 'ink' | 'sage' | 'rust' | 'brass' }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100))
  const bar = { ink: 'bg-primary', sage: 'bg-sage', rust: 'bg-rust', brass: 'bg-brass' }[tone]
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className={cn('h-full rounded-full transition-[width] duration-700', bar)} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Dl({ items }: { items: [string, ReactNode][] }) {
  const { t } = useLanguage()
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-xs text-ink-muted">{t(k)}</dt>
          <dd className="mt-0.5 font-medium break-words">{localizeNode(v, t)}</dd>
        </div>
      ))}
    </dl>
  )
}

import { motion } from 'motion/react'
import { useState } from 'react'
import { cn } from '@/lib/format'

export const SERIES = ['var(--navy)', 'var(--rust)', 'var(--sage)', 'var(--plum)', 'var(--brass)', 'var(--ink-muted)']

export function BarChart({ data, height = 220, color = SERIES[0], format = (n: number) => String(n) }: { data: { label: string; value: number }[]; height?: number; color?: string; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const [hover, setHover] = useState<number | null>(null)
  return (
    <div className="w-full" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(', ')}>
      <div className="flex items-end gap-1.5 sm:gap-2.5" style={{ height }}>
        {data.map((d, i) => (
          <div key={d.label} className="relative flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            {hover === i && (
              <div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full rounded-md bg-primary px-2 py-1 text-[11px] font-semibold whitespace-nowrap text-on-primary">{format(d.value)}</div>
            )}
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: `${(d.value / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className={cn('min-h-[3px] rounded-t-[6px] transition-opacity', hover !== null && hover !== i && 'opacity-50')}
              style={{ background: color }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {data.map((d) => (
          <div key={d.label} className="flex-1 truncate text-center text-[10px] text-ink-muted sm:text-[11px]" title={d.label}>
            {d.label}
          </div>
        ))}
      </div>
    </div>
  )
}

export function Donut({ data, size = 168, centerLabel, centerValue }: { data: { label: string; value: number }[]; size?: number; centerLabel?: string; centerValue?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const r = 42
  const c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(', ')}>
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="12" />
          {data.map((d, i) => {
            const len = (d.value / total) * c
            const el = (
              <motion.circle
                key={d.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={SERIES[i % SERIES.length]}
                strokeWidth="12"
                strokeDasharray={`${Math.max(0, len - 1.2)} ${c}`}
                strokeDashoffset={-acc}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              />
            )
            acc += len
            return el
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-bold">{centerValue ?? total}</span>
          {centerLabel && <span className="text-[11px] text-ink-muted">{centerLabel}</span>}
        </div>
      </div>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-1">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: SERIES[i % SERIES.length] }} />
            <span className="flex-1 truncate text-ink-soft">{d.label}</span>
            <span className="font-semibold tabular-nums">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Sparkline({ values, height = 64, color = 'var(--ink)' }: { values: number[]; height?: number; color?: string }) {
  const w = 300
  const max = Math.max(1, ...values)
  const step = w / Math.max(1, values.length - 1)
  const pts = values.map((v, i) => [i * step, height - 4 - (v / max) * (height - 8)] as const)
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }} aria-hidden>
      <defs>
        <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--brass)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--brass)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w},${height} L0,${height} Z`} fill="url(#spark)" />
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} />
    </svg>
  )
}

export function HBars({ data, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-ink-soft">{d.label}</span>
            <span className="font-semibold tabular-nums">{format(d.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div className="h-full rounded-full" style={{ background: SERIES[i % SERIES.length] }} initial={{ width: 0 }} whileInView={{ width: `${(d.value / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.05 }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

import { useEffect, useState } from 'react'
import { cn } from '@/lib/format'

/** Reference-style info pill: "Kota Kinabalu 10:40am · 4 November, 2026" in Malaysia time (UTC+8). */
export function LocalTime({ className }: { className?: string }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])
  const time = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Kuching', hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase()
  const date = now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kuching', day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className={cn('inline-flex h-9 items-center gap-2.5 rounded-full border border-line bg-surface/50 px-3.5 text-[13px] whitespace-nowrap', className)}>
      <span className="text-ink-muted">Kota Kinabalu</span>
      <span className="font-semibold tabular-nums">{time}</span>
      <span className="text-ink-muted/60">·</span>
      <span className="text-ink-soft">{date}</span>
    </div>
  )
}

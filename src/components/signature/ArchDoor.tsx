import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/format'

export type DoorColor = 'navy' | 'plum' | 'sage' | 'rust'
const DOOR: Record<DoorColor, string> = {
  navy: 'linear-gradient(180deg, #3a4964 0%, #2e3a50 100%)',
  plum: 'linear-gradient(180deg, #745d67 0%, #5c4851 100%)',
  sage: 'linear-gradient(180deg, #869480 0%, #6f7d69 100%)',
  rust: 'linear-gradient(180deg, #b85d33 0%, #9a4a26 100%)',
}

/** Panelled arched door with brass plaque; swings open on hover/focus to reveal its content. */
export function ArchDoor({ to, color, plaque, title, body, cta, icon }: { to: string; color: DoorColor; plaque: string; title: string; body: string; cta: string; icon: ReactNode }) {
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  return (
    <Link
      to={to}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={(e) => {
        if (!open) {
          e.preventDefault()
          setOpen(true)
        }
      }}
      aria-label={`${title}. ${body}`}
      className="group relative block aspect-[5/8] w-full rounded-t-full [perspective:1400px] focus-visible:rounded-t-full"
    >
      {/* White arch frame */}
      <div className="absolute -inset-2.5 rounded-t-full bg-gradient-to-b from-white to-[#eeebe6] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35),inset_0_0_0_1px_rgb(0_0_0/0.05)] dark:from-[#3a3634] dark:to-[#2a2725]" />
      <div className="absolute -inset-1 rounded-t-full bg-[#e9e5df] shadow-[inset_0_2px_6px_rgb(0_0_0/0.12)] dark:bg-[#211f1e]" />

      {/* Revealed room behind the door */}
      <div className="absolute inset-0 flex flex-col items-center justify-end overflow-hidden rounded-t-full bg-gradient-to-b from-[#fbf3df] via-[#f6ead0] to-[#efe2c4] px-5 pb-8 text-center text-[#1c1a1a]">
        <div className="absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_at_50%_20%,rgb(255_255_255/0.9),transparent_70%)]" />
        <span className="relative mb-auto mt-[38%] grid size-12 place-items-center rounded-full bg-[#1c1a1a] text-[#f7f5f1]">{icon}</span>
        <p className="relative font-display text-xl font-bold leading-tight sm:text-2xl">{title}</p>
        <p className="relative mt-2 text-[13px] leading-snug text-[#4a4643]">{body}</p>
        <span className="relative mt-4 inline-flex items-center gap-1 rounded-full bg-[#1c1a1a] px-3.5 py-1.5 text-xs font-semibold text-[#f7f5f1]">
          {cta} <ArrowUpRight className="size-3.5" />
        </span>
      </div>

      {/* The door itself */}
      <motion.div
        className={cn(
          'absolute inset-0 overflow-hidden rounded-t-full',
          color === 'plum'
            ? 'shadow-[inset_0_0_0_1px_rgb(201_165_92/0.42)]'
            : 'shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)]',
        )}
        style={{ background: DOOR[color], transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
        animate={reduce ? { opacity: open ? 0 : 1 } : { rotateY: open ? -78 : 0 }}
        transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 70, damping: 14, mass: 0.9 }}
      >
        <div className="grooves absolute inset-0 opacity-70" />
        {/* Inner arched panel */}
        <div className="absolute inset-x-[11%] top-[6%] bottom-[4%] rounded-t-full shadow-[inset_0_0_0_2px_rgb(0_0_0/0.18),inset_0_0_0_3px_rgb(255_255_255/0.06)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/8 via-transparent to-black/20" />
        {/* Brass plaque */}
        <div className="absolute top-[26%] left-1/2 w-[64%] -translate-x-1/2 rounded-[3px] bg-gradient-to-b from-[#e6cf91] via-[#c9a55c] to-[#a9853f] px-2 py-1.5 text-center shadow-[0_2px_4px_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.5)]">
          <span className="block text-[10px] leading-tight font-bold tracking-[0.12em] text-[#3d2f12] uppercase sm:text-[11px]">{plaque}</span>
        </div>
        {/* Lever handle and keyhole */}
        <div className="absolute top-[58%] right-[9%] flex flex-col items-end gap-3">
          <div className="flex items-center">
            <span className="h-2 w-10 rounded-full bg-gradient-to-b from-[#ecd79d] to-[#a9853f] shadow-[0_2px_3px_rgb(0_0_0/0.4)]" />
            <span className="-ml-1 size-4 rounded-full bg-gradient-to-br from-[#f1dda4] to-[#9c7a36] shadow-[0_2px_3px_rgb(0_0_0/0.4)]" />
          </div>
          <span className="mr-1 grid h-5 w-3 place-items-center rounded-[3px] bg-gradient-to-b from-[#e6cf91] to-[#a9853f]">
            <span className="h-2 w-1 rounded-full bg-[#2a2010]" />
          </span>
        </div>
      </motion.div>
      <div className={cn('pointer-events-none absolute -bottom-2.5 -inset-x-3 h-2.5 rounded-sm bg-gradient-to-b from-[#f4f2ee] to-[#d8d3cc] dark:from-[#3a3634] dark:to-[#2a2725]')} />
    </Link>
  )
}

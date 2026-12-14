import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/format'

/** Spiral-bound flip calendar: each word is a page that flips over the rings. */
export function FlipHeadline({ words, interval = 2800, className }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % words.length), interval)
    return () => clearInterval(t)
  }, [words.length, interval])

  return (
    <div className={cn('relative inline-block w-full max-w-[540px] pt-4', className)} aria-live="polite">
      {/* Heavy drop block behind the pad */}
      <div className="absolute inset-x-3 top-7 -bottom-2.5 rounded-[14px] bg-[#141212] dark:bg-black" style={{ transform: 'translate(10px, 6px) rotate(-1.2deg)' }} />
      {/* Stacked page edges */}
      <div className="absolute inset-x-1.5 top-6 -bottom-1.5 rounded-[14px] border border-black/5 bg-[#ece9e2] dark:bg-[#d9d4cb]" style={{ transform: 'rotate(-1.2deg)' }} />
      <div className="absolute inset-x-0.5 top-5 -bottom-0.5 rounded-[14px] border border-black/5 bg-[#f1eee8] dark:bg-[#e2ddd4]" style={{ transform: 'rotate(-1.2deg)' }} />

      <div className="relative [perspective:1200px]" style={{ transform: 'rotate(-1.2deg)' }}>
        <div className="relative h-[92px] overflow-visible rounded-[14px] bg-[#faf8f4] shadow-[0_18px_40px_-18px_rgb(0_0_0/0.5)] sm:h-[124px] dark:bg-[#efebe4]">
          <AnimatePresence initial={false}>
            <motion.div
              key={i}
              className="absolute inset-0 flex items-center rounded-[14px] bg-[#faf8f4] px-5 [backface-visibility:hidden] sm:px-7 dark:bg-[#efebe4]"
              style={{ transformOrigin: 'top center', zIndex: 1 }}
              initial={reduce ? { opacity: 0 } : { rotateX: 0, opacity: 1 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0, zIndex: 5 } : { rotateX: 100, opacity: 0.2, zIndex: 5 }}
              transition={{ duration: reduce ? 0.2 : 0.7, ease: [0.55, 0, 0.3, 1] }}
            >
              <span className="font-display text-[44px] leading-none font-extrabold tracking-[-0.035em] text-[#141212] sm:text-[64px]">{words[i]}</span>
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute right-4 bottom-2.5 z-10 text-[11px] font-semibold tracking-widest text-[#141212]/35 tabular-nums">
            {String(i + 1).padStart(2, '0')} / {String(words.length).padStart(2, '0')}
          </div>
        </div>
        {/* Spiral rings */}
        <div className="pointer-events-none absolute inset-x-5 -top-4 z-20 flex justify-between">
          {Array.from({ length: 12 }).map((_, k) => (
            <span key={k} className="relative h-7 w-2.5 rounded-full border-2 border-[#9a958d] bg-gradient-to-b from-[#f4f2ee] to-[#bdb8af] shadow-[0_2px_2px_rgb(0_0_0/0.25)]" />
          ))}
        </div>
      </div>
    </div>
  )
}

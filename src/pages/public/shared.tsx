import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { CircleCheck } from 'lucide-react'
import { localizeNode, useLanguage } from '@/app/i18n'

export function PublicHero({ eyebrow, title, muted, intro, aside }: { eyebrow: string; title: string; muted?: string; intro?: string; aside?: ReactNode }) {
  const { t } = useLanguage()
  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-10 pb-10 md:px-8 md:pt-16">
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="mb-5 flex items-center gap-2 text-[13px] font-medium text-ink-soft">
            <span className="size-1.5 rounded-full bg-ink-muted" /> {t(eyebrow)}
          </p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-[44px] leading-[0.98] font-bold tracking-[-0.035em] md:text-[72px]">
            {localizeNode(title, t)}
            {muted && <span className="block text-ink-muted">{localizeNode(muted, t)}</span>}
          </motion.h1>
          {intro && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">{localizeNode(intro, t)}</p>}
        </div>
        {localizeNode(aside, t)}
      </div>
    </section>
  )
}

export function Sheet({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { t } = useLanguage()
  return <div className={`rounded-[24px] border border-line/70 bg-surface p-6 shadow-lift md:p-10 ${className}`}>{localizeNode(children, t)}</div>
}

export function SuccessPanel({ title, body, children }: { title: string; body: ReactNode; children?: ReactNode }) {
  const { t } = useLanguage()
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.15 }} className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-sage/20 text-sage-ink">
        <CircleCheck className="size-8" />
      </motion.div>
      <h2 className="text-3xl font-bold md:text-4xl">{t(title)}</h2>
      <div className="mx-auto mt-3 max-w-md text-ink-soft">{localizeNode(body, t)}</div>
      {localizeNode(children, t)}
    </motion.div>
  )
}

/** Focus the first invalid field after validation (fields use id `f-<key>`). */
export function focusFirst(errors: Record<string, string>) {
  const k = Object.keys(errors)[0]
  if (k) setTimeout(() => document.getElementById(`f-${k}`)?.focus(), 0)
}

import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight, ClipboardCheck, LogIn, Quote, ShieldCheck, Truck, UserPlus } from 'lucide-react'
import { FlipHeadline } from '@/components/signature/FlipHeadline'
import { ArchDoor } from '@/components/signature/ArchDoor'
import { ButtonLink } from '@/components/ui/ui'
import { useLanguage } from '@/app/i18n'

export const IMG = {
  hero: 'https://images.unsplash.com/photo-1593113616828-6f22bca04804?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  story: 'https://images.unsplash.com/photo-1628717341663-0007b0ee2597?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  boxes: 'https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
}

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
}

const STEPS = [
  { icon: <UserPlus className="size-5" />, title: 'Register', body: 'Fill in your personal details, contact information, skills and availability.' },
  { icon: <ShieldCheck className="size-5" />, title: 'Get approved', body: 'An administrator reviews your application and approves it.' },
  { icon: <Truck className="size-5" />, title: 'Get assigned', body: 'Approved, active volunteers are assigned to aid distribution activities.' },
  { icon: <ClipboardCheck className="size-5" />, title: 'Aid on record', body: 'Every activity records its items, quantities and beneficiaries.' },
]

export function Landing() {
  const { t } = useLanguage()
  return (
    <>
      {/* Hero */}
      <section className="relative mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="grid items-end gap-5 pt-4 lg:min-h-[calc(100vh-68px-56px)] lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pt-4">
          <motion.div initial="hidden" animate="show" className="pb-1 lg:pb-20">
            <motion.p variants={rise} custom={0} className="mb-4 flex items-center gap-2 text-[13px] font-medium text-ink-soft sm:mb-6">
              <span className="size-1.5 rounded-full bg-ink-muted" /> {t('Yayasan Amal Malaysia · Cawangan Sabah')}
            </motion.p>
            <motion.h1 variants={rise} custom={1} className="text-[clamp(2rem,8.2vw,4.25rem)] leading-[1.02] font-bold tracking-[-0.035em] text-balance">
              {t('Volunteers and aid,')}
              <span className="block text-ink-muted">{t('in one place for')}</span>
            </motion.h1>
            <motion.div variants={rise} custom={2} className="mt-5 sm:mt-7">
              <FlipHeadline words={['Volunteers', 'Food packs', 'Clothing', 'Medical aid', 'Sabah'].map(t)} />
            </motion.div>
            <motion.p variants={rise} custom={3} className="mt-5 max-w-[470px] text-[16px] leading-relaxed text-ink-soft sm:mt-9 sm:text-[17px]">
              {t('Register as a volunteer, and help YAM Sabah plan and record every aid distribution, from the items handed out to the families who receive them.')}
            </motion.p>
            <motion.div variants={rise} custom={4} className="mt-5 flex flex-wrap gap-3 sm:mt-7">
              <ButtonLink to="/volunteer-signup" size="lg" arrow>
                {t('Register as volunteer')}
              </ButtonLink>
              <ButtonLink to="/login" variant="secondary" size="lg">
                {t('Sign in')}
              </ButtonLink>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-[480px] self-end">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full border-[10px] border-b-0 border-white/80 bg-surface-2 shadow-lift dark:border-[#2e2b29]">
              <img src={IMG.hero} alt={t("Volunteers in blue shirts packing food into bags")} className="size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }} className="absolute bottom-10 -left-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#1c1a1a] px-4 py-2.5 text-sm font-semibold text-[#f7f5f1] shadow-lift sm:-left-10">
              <span className="size-2 animate-pulse rounded-full bg-live" />
              {t('Volunteer registration open')}
            </motion.div>
          </motion.div>
        </div>
        <div className="flex items-center justify-between border-t border-line py-4 text-[11px] font-medium tracking-[0.12em] text-ink-soft uppercase sm:text-xs">
          <span>{t('Volunteer registration')}</span>
          <span className="hidden sm:inline">{t('Aid distribution')}</span>
          <a href="#doors" className="inline-flex items-center gap-1.5 hover:text-ink">
            {t('Scroll to explore')} <ArrowDown className="size-3.5" />
          </a>
        </div>
      </section>

      {/* Doors */}
      <section id="doors" className="relative scroll-mt-16 overflow-hidden py-20 md:py-28">
        <div className="pointer-events-none absolute inset-x-0 top-24 mx-auto h-72 max-w-4xl rounded-full bg-white/60 blur-3xl dark:bg-white/[0.03]" />
        <div className="relative mx-auto max-w-[1240px] px-5 md:px-8">
          <motion.h2 initial="hidden" whileInView="show" viewport={{ once: true }} variants={rise} className="text-center text-[40px] leading-[1.02] font-bold tracking-[-0.03em] md:text-[64px]">
            {t('Help begins behind these doors')}
          </motion.h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-ink-soft">
            <span className="door-hint-hover">{t('Hover or tab to a door to open it.')}</span>
            <span className="door-hint-touch">{t('Tap a door to open it.')}</span>
          </p>
          <div className="mx-auto mt-12 grid max-w-[260px] grid-cols-1 gap-x-8 gap-y-14 sm:max-w-[280px] md:mt-16 md:max-w-[820px] md:grid-cols-3 md:gap-x-12">
            <ArchDoor to="/volunteer-signup" color="sage" plaque={t('Register')} title={t('Become a volunteer')} body={t("Tell us your skills and when you're free.")} cta={t('Register')} icon={<UserPlus className="size-5" />} />
            <ArchDoor to="/login" color="navy" plaque={t('Volunteers')} title={t('Volunteer sign in')} body={t('Update your profile and see your assignments.')} cta={t('Sign in')} icon={<LogIn className="size-5" />} />
            <ArchDoor to="/login?as=admin" color="plum" plaque={t('Staff only')} title={t('Administrator')} body={t('Approve volunteers and manage aid distribution.')} cta={t('Sign in')} icon={<ShieldCheck className="size-5" />} />
          </div>
          <div className="mx-auto mt-2.5 h-3 max-w-[860px] rounded-sm bg-gradient-to-b from-[#f4f2ee] to-[#d8d3cc] shadow-soft dark:from-[#3a3634] dark:to-[#2a2725]" />
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
        <div className="mb-10 grid gap-6 md:grid-cols-2 md:items-end">
          <h2 className="text-4xl leading-[1.02] font-bold md:text-[56px]">
            {t('How it works.')}
            <span className="block text-ink-muted">{t('Four steps.')}</span>
          </h2>
          <p className="max-w-md text-ink-soft md:justify-self-end">{t("Volunteer records and aid distribution records live in one system, so it's always clear who delivered what, to whom, and when.")}</p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li key={s.title} initial="hidden" whileInView="show" viewport={{ once: true }} variants={rise} custom={i} className="rounded-[16px] border border-line/70 bg-surface p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-full bg-primary text-on-primary">{s.icon}</span>
                <span className="font-display text-3xl font-bold text-ink-muted/50">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-2xl font-bold">{t(s.title)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{t(s.body)}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
        <div className="grid overflow-hidden rounded-[24px] border border-line/70 bg-surface shadow-soft md:grid-cols-2">
          <img src={IMG.story} alt={t("Two volunteers in masks and gloves packing paper bags under a canopy")} className="h-72 w-full bg-surface-2 object-cover md:h-full" loading="lazy" />
          <div className="flex flex-col justify-center p-8 md:p-14">
            <Quote className="size-9 text-brass" />
            <blockquote className="mt-5 font-display text-2xl leading-snug font-semibold tracking-tight md:text-[32px]">
              {t("\"I registered once, and now I'm assigned to the distributions near Penampang that match my skills.\"")}
            </blockquote>
            <div className="mt-8 flex items-center gap-3">
              <span className="h-px w-8 bg-brass" />
              <div>
                <p className="font-semibold">Alexander Bryan</p>
                <p className="text-sm text-ink-muted">{t('Volunteer')} · Penampang</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mt-10 bg-[#1c1a1a] text-[#eeeae4] dark:bg-[#141212]">
        <div className="mx-auto max-w-[1240px] border-b border-white/10 px-5 pt-20 pb-16 md:px-8 md:pt-28">
          <h2 className="text-[48px] leading-[0.98] font-bold tracking-[-0.035em] md:text-[96px]">
            {t('Ready to help?')}
            <span className="block text-[#6f6a65]">{t('Register as a volunteer.')}</span>
          </h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/volunteer-signup" className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#eeeae4] pr-1.5 pl-6 font-medium text-[#1c1a1a]">
              {t('Register now')}
              <span className="grid size-9 place-items-center rounded-full bg-[#1c1a1a] text-[#eeeae4] transition-transform group-hover:-rotate-45">
                <ArrowUpRight className="size-4 rotate-45" />
              </span>
            </Link>
            <Link to="/login" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 font-medium hover:bg-white/5">
              <LogIn className="size-4" /> {t('Sign in')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

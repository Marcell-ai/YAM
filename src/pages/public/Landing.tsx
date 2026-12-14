import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight, ChevronDown, ClipboardCheck, LogIn, Mail, MapPin, Phone, ShieldCheck, Truck, UserPlus } from 'lucide-react'
import { FlipHeadline } from '@/components/signature/FlipHeadline'
import { ArchDoor } from '@/components/signature/ArchDoor'
import { ButtonLink } from '@/components/ui/ui'
import { useLanguage } from '@/app/i18n'

export const IMG = {
  hero: '/yam-sabah-hero.png',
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

const YAM_FAQ = [
  {
    question: 'What is Yayasan Amal Malaysia?',
    answers: [
      'AMAL MALAYSIA is a non-governmental organisation registered with Malaysia’s Registry of Societies (ROS), registration no. PPM-10-014-30052001.',
      'Its work is guided by kindness and the motto “Serving Humanity, Doing Good for Allah.”',
    ],
  },
  {
    question: 'What kind of work does YAM do?',
    answers: [
      'YAM runs welfare and humanitarian programmes. During disasters in Malaysia or overseas, it can mobilise volunteers and donations.',
      'For overseas disaster response, YAM works with the International Federation for Relief and Development (IFRD).',
    ],
  },
  {
    question: 'How can I contribute if I work full time?',
    answers: [
      'You can contribute your time, money or goods. Join Relawan Amal to take part in volunteer programmes.',
      'Programmes include outreach to homeless communities, Misi Ziarah Mahabbah in Sabah and Sarawak, and support for converts and people experiencing poverty.',
    ],
  },
  {
    question: 'Are there special requirements to become a volunteer?',
    answers: [
      'No special qualifications are required. Volunteering is open to people of all backgrounds and religions.',
    ],
  },
  {
    question: 'What can I gain from volunteering?',
    answers: [
      'You can take part in humanitarian activities in Malaysia and abroad, supporting communities facing poverty and hardship.',
    ],
  },
  {
    question: 'Can I join if I live outside Kuala Lumpur or Selangor?',
    answers: [
      'Yes. Join the YAM branch in your state. Sabah residents can join Relawan Amal Sabah; volunteers in other states can contact their local branch.',
    ],
  },
  {
    question: 'What are YAM Malaysia’s flagship projects?',
    answers: [
      'YAM has four high-impact programmes: Human Development Academy (HUDA), Education for Better Future (Edu4BetterFuture), Water for Life (Water4Life), and AmalDoktor.',
      'These projects support communities with significant needs, particularly in developing countries.',
    ],
  },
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

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto mb-6 w-full max-w-[540px] self-center lg:mb-12">
            <div className="relative aspect-[4/3] overflow-hidden rounded-t-[80px] border-[10px] border-b-0 border-white/80 bg-[#0b4a33] shadow-lift dark:border-[#2e2b29]">
              <img src={IMG.hero} alt={t("Yayasan Amal Malaysia Cawangan Sabah committee members and volunteers")} className="size-full object-contain" />
            </div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }} className="absolute -bottom-5 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-[#1c1a1a] px-4 py-2.5 text-sm font-semibold text-[#f7f5f1] shadow-lift sm:-left-6">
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

      {/* YAM introduction */}
      <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[24px] border border-line/70 bg-surface p-7 shadow-soft sm:p-10">
            <div className="flex items-center gap-3">
              <img src="/yam-logo.png" alt="" className="size-12 rounded-full bg-white object-contain p-1" />
              <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">{t('YAM Introduction')}</p>
            </div>
            <h2 className="mt-6 text-4xl leading-[1.02] font-bold tracking-[-0.03em] md:text-[52px]">
              {t('About Yayasan Amal Malaysia')}
            </h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-ink-soft">
              {t('A humanitarian NGO registered in Malaysia, serving communities through welfare, disaster relief and volunteer work.')}
            </p>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-[14px] bg-surface-2/60 p-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">{t('ROS registration')}</p>
                <p className="mt-1 font-semibold">PPM-10-014-30052001</p>
              </div>
              <div className="max-w-sm border-l-2 border-brass pl-4">
                <p className="text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">{t('Our motto')}</p>
                <p className="mt-1 font-display text-lg font-semibold">{t('Serving Humanity, Doing Good for Allah')}</p>
              </div>
            </div>
          </div>

          <aside className="rounded-[24px] bg-[#e9d99a] p-7 text-[#1c1a1a] shadow-soft sm:p-9">
            <div className="relative mb-5 size-48 overflow-hidden rounded-[16px] bg-white">
              <img
                src="/yam-sabah-chairman.png"
                alt={t('Portrait of Salman bin Datuk Ismail')}
                className="absolute top-[-15px] left-[-102px] h-[290px] max-w-none"
              />
              <span className="absolute top-3 left-3 rounded-full bg-[#1c5438] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-[#f4df9b] uppercase shadow-soft">
                {t('YAM Sabah Branch')}
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold">Salman bin Datuk Ismail</h3>
            <p className="mt-1 text-sm text-[#5b5135]">{t('Sabah Branch Chairman')}</p>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#725b17]" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t('Office address')}</p>
                  <address className="mt-1 not-italic leading-relaxed text-[#423b29]">
                    Lot 275, Bangunan Kedai, Taman Pasir Putih, 88200 Putatan, Sabah
                  </address>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#725b17]" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t('Email')}</p>
                  <a className="mt-1 inline-block break-all text-[#423b29] hover:text-[#1c5438]" href="mailto:rafihi@hotmail.com">rafihi@hotmail.com</a>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#725b17]" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t('Office phone')}</p>
                  <a className="mt-1 inline-block text-[#423b29] hover:text-[#1c5438]" href="tel:+60389280660">+603-89280660</a>
                  <p className="mt-2 font-semibold">{t('WhatsApp only')}</p>
                  <a className="mt-1 inline-block text-[#423b29] hover:text-[#1c5438]" href="https://wa.me/601161989358">+6011-6198 9358</a>
                </div>
              </div>
            </div>
            <div className="mt-6 border-t border-black/10 pt-5">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#5b5135] uppercase">{t('Bank accounts')}</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-[12px] bg-black/5 p-3">
                  <p className="text-xs text-[#5b5135]">Bank Islam</p>
                  <p className="mt-1 break-all text-sm font-semibold tabular-nums">10016010054313</p>
                </div>
                <div className="rounded-[12px] bg-black/5 p-3">
                  <p className="text-xs text-[#5b5135]">Maybank</p>
                  <p className="mt-1 break-all text-sm font-semibold tabular-nums">560214058559</p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-12">
          <h3 className="mb-5 text-2xl font-bold md:text-3xl">{t('Frequently asked questions')}</h3>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {YAM_FAQ.map((item, index) => (
              <details key={item.question} open={index === 0} className="group rounded-[16px] border border-line/70 bg-surface px-5 py-4 shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:content-none">
                  {t(item.question)}
                  <ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="mt-3 space-y-3 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
                  {item.answers.map((answer) => <p key={answer}>{t(answer)}</p>)}
                </div>
              </details>
            ))}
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

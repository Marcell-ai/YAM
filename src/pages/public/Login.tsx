import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Info } from 'lucide-react'
import { Button, Field, Input, Tabs } from '@/components/ui/ui'
import { useRole } from '@/app/providers'
import { DEMO_VOLUNTEER_ID, useStore } from '@/store/store'
import { verifyPasswordCredential } from '@/lib/credentials'
import { cn } from '@/lib/format'
import { PublicHero, Sheet } from './shared'

const ADMIN_EMAIL = 'admin@yam.org.my'
const DEMO_PASSWORD = 'demo1234'

export function Login() {
  const { state } = useStore()
  const { setRole } = useRole()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [as, setAs] = useState<'volunteer' | 'admin'>(params.get('as') === 'admin' ? 'admin' : 'volunteer')
  const demoVolunteer = state.volunteers.find((v) => v.id === DEMO_VOLUNTEER_ID)!
  const [email, setEmail] = useState(as === 'admin' ? ADMIN_EMAIL : demoVolunteer.email)
  const [password, setPassword] = useState('demo1234')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'warning' | 'danger'; text: string } | null>(null)

  const switchTo = (v: 'volunteer' | 'admin') => {
    setAs(v)
    setEmail(v === 'admin' ? ADMIN_EMAIL : demoVolunteer.email)
    setError('')
    setBusy(false)
    setNotice(null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice(null)
    if (!email.trim() || !password) return setError('Enter your email and password.')
    if (as === 'admin') {
      if (email.trim().toLowerCase() !== ADMIN_EMAIL || password !== DEMO_PASSWORD) {
        return setError('Invalid email or password.')
      }
      setRole('admin')
      return navigate('/admin')
    }
    const v = state.volunteers.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
    if (!v) return setError('Invalid email or password.')
    const credential = state.credentials[v.id]
    let valid = password === DEMO_PASSWORD
    if (credential) {
      setBusy(true)
      try {
        valid = await verifyPasswordCredential(password, credential)
      } catch {
        setBusy(false)
        return setError('Unable to verify credentials in this browser. Please try again.')
      }
      setBusy(false)
    }
    if (!valid) return setError('Invalid email or password.')
    if (v.status === 'Pending') return setNotice({ tone: 'warning', text: 'Your application is still pending review. You can sign in once an administrator approves it.' })
    if (v.status === 'Rejected') return setNotice({ tone: 'danger', text: `Your application was not approved${v.rejectReason ? `: ${v.rejectReason}` : '.'}` })
    setRole('volunteer', v.id)
    navigate('/volunteer')
  }

  return (
    <>
      <PublicHero eyebrow="Log masuk" title="Sign in." muted="Welcome back." />
      <section className="mx-auto max-w-[520px] px-5 pb-24 md:px-8">
        <Sheet>
          <Tabs
            className="mb-8 w-full [&>button]:flex-1 [&>button]:justify-center"
            value={as}
            onChange={switchTo}
            tabs={[
              { value: 'volunteer', label: 'Volunteer' },
              { value: 'admin', label: 'Administrator' },
            ]}
          />
          <form onSubmit={submit} noValidate className="space-y-5">
            <Field label="Email" id="l-email">
              {(id) => <Input id={id} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />}
            </Field>
            <Field label="Password" id="l-password" error={error}>
              {(id) => <Input id={id} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} />}
            </Field>
            {notice && <p className={cn('rounded-[10px] px-3.5 py-2.5 text-sm', notice.tone === 'warning' ? 'bg-brass/18 text-brass-ink' : 'bg-rust/12 text-rust-ink')}>{notice.text}</p>}
            <Button type="submit" size="lg" className="w-full" arrow disabled={busy}>
              {busy ? 'Verifying…' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-6 flex gap-2 rounded-[10px] bg-surface-2/60 px-3.5 py-3 text-xs text-ink-soft">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <span>Prototype credentials: Admin and seeded approved volunteers use demo1234. New volunteers use their registration password after approval. Prototype accounts are held in memory only.</span>
          </p>
          {as === 'volunteer' && (
            <p className="mt-6 text-center text-sm text-ink-muted">
              New volunteer?{' '}
              <Link to="/volunteer-signup" className="font-semibold text-ink underline-offset-4 hover:underline">
                Register here
              </Link>
            </p>
          )}
        </Sheet>
      </section>
    </>
  )
}

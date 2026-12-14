import { createBrowserRouter, Link } from 'react-router'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AppLayout } from '@/layouts/AppLayout'
import { Landing } from '@/pages/public/Landing'
import { VolunteerSignup } from '@/pages/public/VolunteerSignup'
import { Login } from '@/pages/public/Login'
import { Dashboard } from '@/pages/admin/Dashboard'
import { Volunteers } from '@/pages/admin/Volunteers'
import { Distributions } from '@/pages/admin/Distributions'
import { DistributionDetail } from '@/pages/admin/DistributionDetail'
import { Beneficiaries } from '@/pages/admin/Beneficiaries'
import { AidItems } from '@/pages/admin/AidItems'
import { Reports } from '@/pages/admin/Reports'
import { Profile } from '@/pages/volunteer/Profile'
import { Assignments } from '@/pages/volunteer/Assignments'
import { buttonClass } from '@/components/ui/ui'
import { useLanguage } from './i18n'

function NotFound() {
  const { t } = useLanguage()
  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-5 py-28 text-center">
        <p className="font-display text-7xl font-extrabold">404</p>
        <p className="mt-3 text-lg text-ink-soft">{t("This door doesn't lead anywhere.")}</p>
        <Link to="/" className={buttonClass('primary', 'md', 'mt-8')}>
          {t('Back home')}
        </Link>
      </div>
    </PublicLayout>
  )
}

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(
  [
    {
      element: <PublicLayout />,
      children: [
        { index: true, element: <Landing /> },
        { path: 'volunteer-signup', element: <VolunteerSignup /> },
        { path: 'login', element: <Login /> },
      ],
    },
    {
      path: 'admin',
      element: <AppLayout area="admin" />,
      children: [
        { index: true, element: <Dashboard /> },
        { path: 'volunteers', element: <Volunteers /> },
        { path: 'distributions', element: <Distributions /> },
        { path: 'distributions/:id', element: <DistributionDetail /> },
        { path: 'beneficiaries', element: <Beneficiaries /> },
        { path: 'aid-items', element: <AidItems /> },
        { path: 'reports', element: <Reports /> },
      ],
    },
    {
      path: 'volunteer',
      element: <AppLayout area="volunteer" />,
      children: [
        { index: true, element: <Profile /> },
        { path: 'assignments', element: <Assignments /> },
      ],
    },
    { path: '*', element: <NotFound /> },
  ],
  { basename },
)

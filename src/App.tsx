import { useCallback, useState } from 'react'
import { useCurrentUser } from './store'
import { useRoute, navigate } from './router'
import { AppShell } from './components/Layout'
import { SplashScreen } from './components/SplashScreen'
import { Button, EmptyState, PageHeader, ToastStack } from './components/UI'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { SearchPage } from './pages/SearchPage'
import { MatchesPage } from './pages/MatchesPage'
import { RiderRidePage } from './pages/RiderRidePage'
import { DriverRidesPage } from './pages/DriverRidesPage'
import { PostRidePage } from './pages/PostRidePage'
import { DriverRidePage } from './pages/DriverRidePage'
import { RequestsPage } from './pages/RequestsPage'
import { WalletPage } from './pages/WalletPage'
import { ProfilePage } from './pages/ProfilePage'
import { UserProfilePage } from './pages/UserProfilePage'
import { PreferencesPage } from './pages/PreferencesPage'
import { SettingsPage } from './pages/SettingsPage'
import { RegistrationSuccessPage } from './pages/RegistrationSuccessPage'
import { ImpactPage } from './pages/ImpactPage'

function NotFound() {
  return <div><PageHeader title="Page not found" onBack={() => navigate('/')} /><div className="p-4"><EmptyState icon="search" title="We couldn’t find that screen" description="Use the home button to return to your WayWeGo dashboard." action={<Button onClick={() => navigate('/')}>Go home</Button>} /></div></div>
}

const SPLASH_SEEN_KEY = 'waywego-splash-seen'

function isReload() {
  if (typeof window === 'undefined') return false
  const navigation = window.performance?.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined
  return navigation?.type === 'reload'
}

function shouldShowSplash() {
  if (typeof window === 'undefined') return false
  // A tab session is a fresh launch; a reload in that same tab is not.
  // Mark it immediately so reloading during the animation does not replay it.
  let seen = isReload()
  try {
    seen = seen || window.sessionStorage.getItem(SPLASH_SEEN_KEY) === 'true'
    window.sessionStorage.setItem(SPLASH_SEEN_KEY, 'true')
  } catch {
    // Storage can be blocked; reload detection still protects ordinary reloads.
  }
  return !seen
}

export default function App() {
  const [showSplash, setShowSplash] = useState(shouldShowSplash)
  const finishSplash = useCallback(() => {
    try {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, 'true')
    } catch {
      // The splash can still be completed when storage is unavailable.
    }
    setShowSplash(false)
  }, [])
  const { path, query } = useRoute()
  const user = useCurrentUser()
  if (showSplash) return <SplashScreen onComplete={finishSplash} />
  if (!user) return <><AuthPage /><ToastStack /></>
  if (path === '/registration-success') return <><RegistrationSuccessPage /><ToastStack /></>

  let content = <NotFound />
  if (path === '/' || path === '/auth') content = <HomePage />
  else if (path === '/rider/search') content = <SearchPage />
  else if (path === '/rider/matches') content = <MatchesPage query={query} />
  else if (path === '/requests') content = <RequestsPage />
  else if (path === '/wallet') content = <WalletPage />
  else if (path === '/impact') content = <ImpactPage />
  else if (path === '/profile') content = <ProfilePage />
  else if (path === '/preferences') content = <PreferencesPage />
  else if (path === '/settings') content = <SettingsPage />
  else if (path === '/driver/rides') content = <DriverRidesPage />
  else if (path === '/driver/post') content = <PostRidePage />
  else {
    const userProfile = path.match(/^\/user\/([^/]+)$/)
    const riderRide = path.match(/^\/rider\/ride\/([^/]+)$/)
    const driverRide = path.match(/^\/driver\/ride\/([^/]+)$/)
    if (userProfile) content = <UserProfilePage userId={decodeURIComponent(userProfile[1])} />
    else if (riderRide) content = <RiderRidePage rideId={decodeURIComponent(riderRide[1])} query={query} />
    else if (driverRide) content = <DriverRidePage rideId={decodeURIComponent(driverRide[1])} />
  }

  return <><AppShell path={path}>{content}</AppShell><ToastStack /></>
}

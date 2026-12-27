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
import { PreferencesPage } from './pages/PreferencesPage'
import { SettingsPage } from './pages/SettingsPage'
import { RegistrationSuccessPage } from './pages/RegistrationSuccessPage'
import { ImpactPage } from './pages/ImpactPage'

function NotFound() {
  return <div><PageHeader title="Page not found" onBack={() => navigate('/')} /><div className="p-4"><EmptyState icon="search" title="We couldn’t find that screen" description="Use the home button to return to your WayWeGo dashboard." action={<Button onClick={() => navigate('/')}>Go home</Button>} /></div></div>
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const finishSplash = useCallback(() => setShowSplash(false), [])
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
    const riderRide = path.match(/^\/rider\/ride\/([^/]+)$/)
    const driverRide = path.match(/^\/driver\/ride\/([^/]+)$/)
    if (riderRide) content = <RiderRidePage rideId={decodeURIComponent(riderRide[1])} query={query} />
    else if (driverRide) content = <DriverRidePage rideId={decodeURIComponent(driverRide[1])} />
  }

  return <><AppShell path={path}>{content}</AppShell><ToastStack /></>
}

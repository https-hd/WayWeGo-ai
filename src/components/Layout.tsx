import { useState, type ReactNode } from 'react'
import { useCurrentUser, useAppStore } from '../store'
import { navigate } from '../router'
import { cn } from '../utils'
import { Icon } from './Icon'
import { InstallAppButton } from './InstallAppButton'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { label: 'Home', icon: 'home', to: '/' },
  { label: 'Ride', icon: 'search', to: '/rider/search' },
  { label: 'Drive', icon: 'car', to: '/driver/rides' },
]

export function AppShell({ path, children }: { path: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useCurrentUser()
  const logout = useAppStore((state) => state.logout)
  if (!user) return null

  const go = (to: string) => {
    setMenuOpen(false)
    navigate(to)
  }
  const isActive = (to: string) => {
    if (to === '/') return path === '/'
    if (to === '/rider/search') return path.startsWith('/rider/')
    if (to === '/driver/rides') return path.startsWith('/driver/')
    return path.startsWith(to)
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#e9efe8]">
      <div className="relative mx-auto min-h-screen min-h-[100dvh] w-full max-w-none bg-[#F6F7F2] shadow-sm sm:max-w-md">
        <div className="flex items-center justify-between px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <button type="button" onClick={() => go('/')} className="flex items-center gap-2.5 text-left" aria-label="WayWeGo home">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-900 text-white shadow-card"><Icon name="leaf" size={20} /></span>
            <span>
              <span className="block text-xl font-bold tracking-tight text-ink-900">WayWeGo</span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-teal-600">Go together. Go greener.</span>
            </span>
          </button>
          <button type="button" onClick={() => setMenuOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e3ebe3] bg-white text-ink-700 shadow-card transition hover:bg-brand-50" aria-label="Open menu"><Icon name="menu" /></button>
        </div>
        <main className="page-transition pb-[calc(7rem+env(safe-area-inset-bottom))]">{children}</main>
        <nav className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-around rounded-[26px] border border-white/70 bg-white/90 p-2 shadow-float backdrop-blur-xl" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.to}
              onClick={() => go(item.to)}
              className={cn('flex min-w-16 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[10px] font-semibold transition', isActive(item.to) ? 'bg-brand-900 text-white shadow-sm' : 'text-gray-400 hover:bg-brand-50 hover:text-brand-800')}
              aria-current={isActive(item.to) ? 'page' : undefined}
            >
              <Icon name={item.icon} size={21} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-ink-900/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0" onClick={() => setMenuOpen(false)} aria-label="Close menu" />
          <aside className="absolute bottom-0 right-0 top-0 w-full max-w-xs overflow-y-auto rounded-l-[28px] bg-[#F6F7F2] p-5 shadow-float">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-200 font-bold text-brand-900">{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
                <div><p className="font-bold text-ink-900">{user.name}</p><p className="text-xs text-gray-500">{user.email}</p></div>
              </div>
              <button type="button" onClick={() => setMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-gray-500 shadow-card" aria-label="Close menu"><Icon name="close" /></button>
            </div>
            <div className="mb-5"><InstallAppButton /></div>
            <ThemeToggle className="mb-5" />
            <div className="space-y-1">
              {[
                { label: 'Requests', icon: 'users', to: '/requests' },
                { label: 'Account & profile', icon: 'user', to: '/profile' },
                { label: 'Wallet & payments', icon: 'wallet', to: '/wallet' },
                { label: 'Eco impact & rewards', icon: 'leaf', to: '/impact' },
                { label: 'Ride preferences', icon: 'settings', to: '/preferences' },
                { label: 'Settings', icon: 'settings', to: '/settings' },
              ].map((item) => (
                <button type="button" key={item.to} onClick={() => go(item.to)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-800">
                  <Icon name={item.icon} />{item.label}<Icon name="forward" size={16} className="ml-auto text-gray-400" />
                </button>
              ))}
            </div>
            <div className="my-5 border-t border-[#e3ebe3]" />
            <button type="button" onClick={() => { logout(); go('/auth') }} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50">
              <Icon name="logout" />Log out
            </button>
            <p className="mt-8 text-center text-xs leading-relaxed text-gray-400">WayWeGo demo<br />Local data · no real payments</p>
          </aside>
        </div>
      )}
    </div>
  )
}

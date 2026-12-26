import { useState, type ReactNode } from 'react'
import { useCurrentUser, useAppStore } from '../store'
import { navigate } from '../router'
import { cn } from '../utils'
import { Icon } from './Icon'

const navItems = [
  { label: 'Home', icon: 'home', to: '/' },
  { label: 'Ride', icon: 'search', to: '/rider/search' },
  { label: 'Drive', icon: 'car', to: '/driver/rides' },
  { label: 'Requests', icon: 'users', to: '/requests' },
  { label: 'Profile', icon: 'user', to: '/profile' },
]

export function AppShell({ path, children }: { path: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useCurrentUser()
  const logout = useAppStore((state) => state.logout)
  const notify = useAppStore((state) => state.notify)
  if (!user) return null

  const go = (to: string) => {
    setMenuOpen(false)
    navigate(to)
  }
  const isActive = (to: string) => to === '/' ? path === '/' : path.startsWith(to)

  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <div className="relative mx-auto min-h-screen w-full max-w-md bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <button type="button" onClick={() => go('/')} className="flex items-center gap-2 text-left" aria-label="WayWeGo home">
            <span className="rounded-xl bg-brand-600 p-2 text-white"><Icon name="leaf" size={19} /></span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-brand-800">WayWeGo</span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-teal-600">Go together, go greener</span>
            </span>
          </button>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => notify('info', 'You’re all caught up.')} className="rounded-full p-2 text-gray-500 hover:bg-gray-100" aria-label="Notifications"><Icon name="bell" /></button>
            <button type="button" onClick={() => setMenuOpen(true)} className="rounded-full p-2 text-gray-600 hover:bg-gray-100" aria-label="Open menu"><Icon name="menu" /></button>
          </div>
        </div>
        <main className="pb-24">{children}</main>
        <nav className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-md -translate-x-1/2 items-start justify-around border-t border-gray-200 bg-white/95 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.to}
              onClick={() => go(item.to)}
              className={cn('flex min-w-14 flex-col items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium', isActive(item.to) ? 'text-brand-700' : 'text-gray-400 hover:text-gray-600')}
              aria-current={isActive(item.to) ? 'page' : undefined}
            >
              <Icon name={item.icon} size={21} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-gray-950/40" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0" onClick={() => setMenuOpen(false)} aria-label="Close menu" />
          <aside className="absolute bottom-0 right-0 top-0 w-full max-w-xs overflow-y-auto bg-white p-5 shadow-float">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
                <div><p className="font-semibold text-gray-900">{user.name}</p><p className="text-xs text-gray-500">{user.email}</p></div>
              </div>
              <button type="button" onClick={() => setMenuOpen(false)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100" aria-label="Close menu"><Icon name="close" /></button>
            </div>
            <div className="space-y-1">
              {[
                { label: 'Account & profile', icon: 'user', to: '/profile' },
                { label: 'Wallet & payments', icon: 'wallet', to: '/wallet' },
                { label: 'Eco impact & rewards', icon: 'leaf', to: '/impact' },
                { label: 'Ride preferences', icon: 'settings', to: '/preferences' },
                { label: 'Settings', icon: 'settings', to: '/settings' },
              ].map((item) => (
                <button type="button" key={item.to} onClick={() => go(item.to)} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-gray-700 hover:bg-brand-50 hover:text-brand-700">
                  <Icon name={item.icon} />{item.label}<Icon name="forward" size={16} className="ml-auto text-gray-400" />
                </button>
              ))}
            </div>
            <div className="my-5 border-t border-gray-100" />
            <button type="button" onClick={() => { logout(); go('/auth') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50">
              <Icon name="logout" />Log out
            </button>
            <p className="mt-8 text-center text-xs leading-relaxed text-gray-400">WayWeGo demo<br />Local data · no real payments</p>
          </aside>
        </div>
      )}
    </div>
  )
}

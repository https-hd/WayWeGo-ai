import { useState } from 'react'
import { useAppStore } from '../store'
import { navigate } from '../router'
import { Button, Card, Modal, PageHeader, SelectInput } from '../components/UI'
import { Icon } from '../components/Icon'
import { ThemeToggle } from '../components/ThemeToggle'
import { getDevicePreview, setDevicePreview, type DevicePreview } from '../devicePreview'

export function SettingsPage() {
  const resetDemo = useAppStore((state) => state.resetDemo)
  const logout = useAppStore((state) => state.logout)
  const [resetOpen, setResetOpen] = useState(false)
  const [devicePreview, setDevicePreviewState] = useState<DevicePreview>(getDevicePreview)
  const changeDevicePreview = (preview: DevicePreview) => {
    setDevicePreviewState(preview)
    setDevicePreview(preview)
  }
  return (
    <div>
      <PageHeader title="Settings" subtitle="Demo data and app information" onBack={() => navigate('/profile')} />
      <div className="space-y-4 px-4 py-5">
        <Card>
          <h2 className="text-base font-bold text-ink-900">Appearance</h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-500">Choose the look that feels comfortable. Your preference stays on this device.</p>
          <ThemeToggle className="mt-4" />
        </Card>
        <Card className="hidden md:block">
          <h2 className="text-base font-bold text-ink-900">Desktop device preview</h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-500">Choose a phone-sized canvas for laptop viewing. The mobile layout stays unchanged.</p>
          <label className="mt-4 block space-y-1.5">
            <span className="text-sm font-medium text-gray-700">Device size</span>
            <SelectInput
              value={devicePreview}
              onChange={(event) => changeDevicePreview(event.target.value as DevicePreview)}
              aria-label="Desktop device preview"
            >
              <option value="default">Default canvas</option>
              <option value="iphone16">iPhone 16 · 393 px wide</option>
            </SelectInput>
          </label>
          <p className="mt-2 text-xs leading-relaxed text-gray-500">Saved on this device · desktop web only</p>
        </Card>
        <Card><div className="flex items-center gap-3"><span className="rounded-xl bg-emerald-50 p-2 text-emerald-600"><Icon name="leaf" /></span><div><h2 className="font-bold text-ink-900">WayWeGo demo</h2><p className="mt-1 text-xs leading-relaxed text-gray-500">Version 0.1 · local-first prototype</p></div></div><div className="mt-4 space-y-2 text-xs leading-relaxed text-gray-500"><p>✓ Rider and driver accounts can coexist</p><p>✓ Requests, seats, wallet and QR boarding are functional</p><p>✓ Data persists in this browser</p><p>✓ No real payments or external map service</p></div></Card>
        <Card><h2 className="text-base font-bold text-ink-900">Demo data</h2><p className="mt-1 text-sm leading-relaxed text-gray-500">Reset restores the original users, rides, wallet transactions and demo login. Any changes you made in this browser will be replaced.</p><Button variant="danger" full className="mt-4" onClick={() => setResetOpen(true)}>Reset demo data</Button></Card>
        <Card><h2 className="text-base font-bold text-ink-900">Account</h2><p className="mt-1 text-sm text-gray-500">Log out of the current local account.</p><Button variant="ghost" full className="mt-3" onClick={() => { logout(); navigate('/auth') }}><Icon name="logout" size={17} />Log out</Button></Card>
        <p className="text-center text-xs leading-relaxed text-gray-400">Built for the WayWeGo UX/UI case study.<br />Sustainable travel, together.</p>
      </div>
      {resetOpen && <Modal title="Reset demo data?" onClose={() => setResetOpen(false)}><p className="text-sm leading-relaxed text-gray-600">This replaces all local changes with the original demo dataset.</p><div className="mt-5 flex gap-2"><Button variant="ghost" full onClick={() => setResetOpen(false)}>Keep my data</Button><Button variant="danger" full onClick={() => { resetDemo(); setResetOpen(false); navigate('/') }}>Reset demo</Button></div></Modal>}
    </div>
  )
}

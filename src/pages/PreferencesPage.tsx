import { useEffect, useState } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { DEFAULT_PREFERENCES, preferenceSummary } from '../utils'
import type { Preferences, Role } from '../types'
import { Button, Card, EmptyState, PageHeader, PreferenceToggles } from '../components/UI'

export function PreferencesPage() {
  const user = useCurrentUser()
  const savePreferences = useAppStore((state) => state.savePreferences)
  const [role, setRole] = useState<Role>('rider')
  const [prefs, setPrefs] = useState<Preferences>(user?.riderPrefs || DEFAULT_PREFERENCES)
  useEffect(() => {
    if (!user) return
    setPrefs(role === 'rider' ? user.riderPrefs : user.driver?.driverPrefs || DEFAULT_PREFERENCES)
  }, [role, user])
  if (!user) return null
  return (
    <div>
      <PageHeader title="Preferences" subtitle="Save defaults for every ride" onBack={() => navigate('/profile')} />
      <div className="space-y-5 px-4 py-5">
        <div className="grid grid-cols-2 rounded-2xl bg-[#edf1eb] p-1">{(['rider', 'driver'] as Role[]).map((item) => <button key={item} type="button" onClick={() => setRole(item)} className={`rounded-xl py-2.5 text-sm font-semibold capitalize ${role === item ? 'bg-white text-brand-800 shadow-sm' : 'text-gray-500'}`}>{item} preferences</button>)}</div>
        {role === 'driver' && !user.driver ? <EmptyState icon="car" title="Add a car first" description="Driver preferences are saved with your car profile." action={<Button onClick={() => navigate('/profile')}>Add car details</Button>} /> : <Card className="p-4"><div className="mb-4"><h2 className="font-bold text-ink-900">What matters on your trips?</h2><p className="mt-1 text-xs leading-relaxed text-gray-500">These defaults are attached when you search or post a ride. You can change them for an individual ride too.</p></div><PreferenceToggles prefs={prefs} onChange={setPrefs} /><div className="mt-4 rounded-2xl bg-brand-50/60 p-3 text-xs leading-relaxed text-gray-500"><span className="font-semibold text-gray-700">Current summary:</span> {preferenceSummary(prefs)}</div><Button full className="mt-4" onClick={() => savePreferences(role, prefs)}>Save my preferences</Button></Card>}
        <Button variant="ghost" full onClick={() => setPrefs({ ...DEFAULT_PREFERENCES })}>Reset to suggested defaults</Button>
      </div>
    </div>
  )
}

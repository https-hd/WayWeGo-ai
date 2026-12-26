import { useState, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { PLACES, addDays, preferencesWith, todayISO } from '../utils'
import type { Preferences } from '../types'
import { Button, Card, Field, PageHeader, SelectInput, TextInput, PreferenceToggles } from '../components/UI'
import { Icon } from '../components/Icon'

export function SearchPage() {
  const user = useCurrentUser()
  const savePreferences = useAppStore((state) => state.savePreferences)
  const [fromId, setFromId] = useState('p-al-qusais')
  const [toId, setToId] = useState('p-dic')
  const [date, setDate] = useState(addDays(todayISO(), 1))
  const [time, setTime] = useState('09:00')
  const [seats, setSeats] = useState(1)
  const [prefs, setPrefs] = useState<Preferences>(user?.riderPrefs || preferencesWith())
  const [showPreferences, setShowPreferences] = useState(false)
  const [error, setError] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (fromId === toId) return setError('Pickup and destination must be different.')
    if (date < todayISO()) return setError('Choose today or a future date.')
    if (!user) return setError('Please log in again.')
    savePreferences('rider', prefs)
    const query = new URLSearchParams({ from: fromId, to: toId, date, time, seats: String(seats) })
    navigate(`/rider/matches?${query.toString()}`)
  }
  const swap = () => {
    setFromId(toId)
    setToId(fromId)
  }
  return (
    <div>
      <PageHeader title="Find a ride" subtitle="Dubai & Sharjah student carpooling" onBack={() => navigate('/')} />
      <form onSubmit={submit} className="space-y-4 px-4 py-5">
        <Card className="space-y-4">
          <div className="relative space-y-3">
            <Field label="Pickup">
              <SelectInput value={fromId} onChange={(event) => setFromId(event.target.value)}>{PLACES.map((place) => <option key={place.id} value={place.id}>{place.name} · {place.emirate}</option>)}</SelectInput>
            </Field>
            <button type="button" onClick={swap} className="absolute right-3 top-[52px] z-10 rounded-full border border-gray-200 bg-white p-2 text-brand-600 shadow-sm" aria-label="Swap pickup and destination"><Icon name="menu" size={16} className="rotate-90" /></button>
            <Field label="Destination">
              <SelectInput value={toId} onChange={(event) => setToId(event.target.value)}>{PLACES.map((place) => <option key={place.id} value={place.id}>{place.name} · {place.emirate}</option>)}</SelectInput>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date"><TextInput type="date" min={todayISO()} value={date} onChange={(event) => setDate(event.target.value)} required /></Field>
            <Field label="Departure"><TextInput type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></Field>
          </div>
          <Field label="Seats needed"><SelectInput value={seats} onChange={(event) => setSeats(Number(event.target.value))}>{[1, 2, 3, 4].map((number) => <option key={number} value={number}>{number} seat{number > 1 ? 's' : ''}</option>)}</SelectInput></Field>
        </Card>
        <Card className="p-4">
          <button type="button" onClick={() => setShowPreferences(!showPreferences)} className="flex w-full items-center justify-between text-left">
            <span><span className="block text-sm font-semibold text-gray-800">Ride preferences</span><span className="mt-1 block text-xs text-gray-500">Music, A/C, smoking, pets and more</span></span>
            <Icon name={showPreferences ? 'back' : 'forward'} className={showPreferences ? '-rotate-90' : ''} />
          </button>
          {showPreferences && <div className="mt-4 border-t border-gray-100 pt-4"><PreferenceToggles prefs={prefs} onChange={setPrefs} /></div>}
        </Card>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
        <Button type="submit" full><Icon name="search" size={18} />Show matching rides</Button>
        <p className="text-center text-xs leading-relaxed text-gray-400">Matches are based on route, date, seats and your preferences.</p>
      </form>
    </div>
  )
}

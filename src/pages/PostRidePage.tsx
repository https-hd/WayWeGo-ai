import { useState, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { PLACES, addDays, isValidISODate, isValidTime, preferencesWith, todayISO } from '../utils'
import type { Preferences } from '../types'
import { Button, Card, Field, PageHeader, PreferenceToggles, SelectInput, TextInput } from '../components/UI'
import { Icon } from '../components/Icon'

export function PostRidePage() {
  const user = useCurrentUser()
  const createRide = useAppStore((state) => state.createRide)
  const savePreferences = useAppStore((state) => state.savePreferences)
  const [fromId, setFromId] = useState(() => {
    if (user?.emirate === 'Sharjah') return 'p-al-qusais'
    if (user?.emirate && user.emirate !== 'Dubai') {
      return PLACES.find((place) => place.emirate === user.emirate)?.id || 'p-al-nahda'
    }
    return 'p-al-nahda'
  })
  const [toId, setToId] = useState('p-dic')
  const [date, setDate] = useState(addDays(todayISO(), 1))
  const [time, setTime] = useState('18:00')
  const [seats, setSeats] = useState(2)
  const [price, setPrice] = useState(15)
  const [prefs, setPrefs] = useState<Preferences>(user?.driver?.driverPrefs || preferencesWith())
  const [showPreferences, setShowPreferences] = useState(false)
  const [error, setError] = useState('')
  if (!user) return null
  if (!user.driver) return <div><PageHeader title="Post a ride" onBack={() => navigate('/driver/rides')} /><div className="p-4"><Card><p className="text-sm text-gray-600">Add your car details before posting a ride.</p><Button className="mt-4" full onClick={() => navigate('/profile')}>Go to profile</Button></Card></div></div>

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const from = PLACES.find((place) => place.id === fromId)
    const to = PLACES.find((place) => place.id === toId)
    if (!from || !to || from.id === to.id) return setError('Choose two different locations.')
    if (!isValidISODate(date)) return setError('Choose a valid date.')
    if (date < todayISO()) return setError('Departure date cannot be in the past.')
    if (!isValidTime(time)) return setError('Choose a valid departure time.')
    if (!Number.isInteger(seats) || seats < 1 || seats > user.driver!.car.seats) return setError(`Choose between 1 and ${user.driver!.car.seats} seats.`)
    if (!Number.isFinite(price) || price < 0) return setError('Price cannot be negative.')
    savePreferences('driver', prefs)
    const result = createRide({ from, to, date, time, seatsTotal: seats, pricePerSeat: price, prefs })
    if (result.ok) navigate('/driver/rides')
    else setError(result.message)
  }

  return (
    <div>
      <PageHeader title="Post a ride" subtitle="Offer a seat on your journey" onBack={() => navigate('/driver/rides')} />
      <form onSubmit={submit} className="space-y-5 px-4 py-5">
        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2"><span className="rounded-2xl bg-brand-50 p-2.5 text-brand-700"><Icon name="car" /></span><div><p className="text-sm font-semibold text-ink-800">{user.driver.car.make} {user.driver.car.model}</p><p className="text-xs text-gray-500">{user.driver.car.plate} · {user.driver.car.seats} seats</p></div></div>
          <div className="space-y-3">
            <Field label="Pickup"><SelectInput value={fromId} onChange={(event) => setFromId(event.target.value)}>{PLACES.map((place) => <option key={place.id} value={place.id}>{place.name} · {place.emirate}</option>)}</SelectInput></Field>
            <Field label="Destination"><SelectInput value={toId} onChange={(event) => setToId(event.target.value)}>{PLACES.map((place) => <option key={place.id} value={place.id}>{place.name} · {place.emirate}</option>)}</SelectInput></Field>
          </div>
        </Card>
        <Card className="space-y-4">
          <div className="grid grid-cols-2 gap-3"><Field label="Date"><TextInput type="date" min={todayISO()} value={date} onChange={(event) => setDate(event.target.value)} required /></Field><Field label="Departure"><TextInput type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></Field></div>
          <div className="grid grid-cols-2 gap-3"><Field label="Seats offered"><SelectInput value={seats} onChange={(event) => setSeats(Number(event.target.value))}>{Array.from({ length: user.driver!.car.seats }, (_, index) => index + 1).map((number) => <option key={number} value={number}>{number}</option>)}</SelectInput></Field><Field label="Price per seat (AED)"><TextInput type="number" min={0} step="0.5" value={price} onChange={(event) => setPrice(Number(event.target.value))} required /></Field></div>
        </Card>
        <Card className="p-4">
          <button type="button" onClick={() => setShowPreferences(!showPreferences)} className="flex w-full items-center justify-between text-left"><span><span className="block text-sm font-semibold text-ink-800">Driver preferences</span><span className="mt-1 block text-xs text-gray-500">Set the conditions for your passengers</span></span><Icon name={showPreferences ? 'back' : 'forward'} className={showPreferences ? '-rotate-90' : ''} /></button>
          {showPreferences && <div className="mt-4 border-t border-gray-100 pt-4"><PreferenceToggles prefs={prefs} onChange={setPrefs} /></div>}
        </Card>
        {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
        <Button type="submit" full><Icon name="plus" size={18} />Post ride</Button>
        <p className="text-center text-xs leading-relaxed text-gray-400">You can review requests before starting the ride.</p>
      </form>
    </div>
  )
}

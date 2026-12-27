import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import type { Car, Emirate } from '../types'
import { Avatar, Badge, Button, Card, Field, PageHeader, SelectInput, TextInput } from '../components/UI'
import { Icon } from '../components/Icon'
import { compressProfilePhoto } from '../profilePhoto'

const emirates: Emirate[] = ['Dubai', 'Sharjah', 'Abu Dhabi', 'Ajman', 'Ras Al Khaimah', 'Umm Al Quwain', 'Fujairah']

export function ProfilePage() {
  const user = useCurrentUser()
  const updateProfile = useAppStore((state) => state.updateProfile)
  const saveCar = useAppStore((state) => state.saveCar)
  const logout = useAppStore((state) => state.logout)
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', university: user?.university || '', emirate: user?.emirate || 'Dubai' as Emirate })
  const [car, setCar] = useState<Car>(user?.driver?.car || { make: '', model: '', color: '', plate: '', seats: 4, emirate: 'Dubai' })
  const [editingCar, setEditingCar] = useState(!user?.driver)
  const [error, setError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const photoInput = useRef<HTMLInputElement>(null)
  if (!user) return null

  const submitProfile = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const result = updateProfile({ ...profile, name: profile.name.trim(), phone: profile.phone.trim(), university: profile.university.trim() })
    if (!result.ok) setError(result.message)
  }
  const submitCar = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const result = saveCar({ ...car, seats: Number(car.seats) })
    if (result.ok) setEditingCar(false)
    else setError(result.message)
  }

  const uploadPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPhotoError('')
    try {
      const avatarUrl = await compressProfilePhoto(file)
      const result = updateProfile({ avatarUrl })
      if (!result.ok) setPhotoError(result.message)
    } catch (cause) {
      setPhotoError(cause instanceof Error ? cause.message : 'Could not upload that photo.')
    }
  }

  const removePhoto = () => {
    setPhotoError('')
    const result = updateProfile({ avatarUrl: null })
    if (!result.ok) setPhotoError(result.message)
  }

  return (
    <div>
      <PageHeader title="Profile" subtitle="Account, car and sustainability" onBack={() => navigate('/')} right={<button type="button" onClick={() => navigate('/settings')} className="rounded-full p-2 text-gray-500 hover:bg-gray-100" aria-label="Settings"><Icon name="settings" /></button>} />
      <div className="space-y-5 px-4 py-5">
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="lg" src={user.avatarUrl} />
            <div className="min-w-0 flex-1"><h2 className="truncate text-xl font-bold text-ink-900">{user.name}</h2><p className="truncate text-sm text-gray-500">{user.email}</p><div className="mt-2 flex gap-1">{user.roles.map((role) => <Badge key={role} tone="brand">{role}</Badge>)}<Badge tone="green">★ {user.rating.toFixed(1)}</Badge></div></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Profile picture file" onChange={uploadPhoto} />
            <Button variant="secondary" onClick={() => photoInput.current?.click()}><Icon name="camera" size={17} />Upload photo</Button>
            {user.avatarUrl ? <Button variant="ghost" onClick={removePhoto}>Remove photo</Button> : null}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-gray-400">JPG, PNG or WebP · resized to 512 px · stored on this device</p>
          {photoError && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{photoError}</p>}
        </Card>
        <div className="grid grid-cols-3 gap-2">{[{ label: 'Rides taken', value: user.tripsTaken, green: false }, { label: 'Rides given', value: user.tripsGiven, green: false }, { label: 'CO₂ saved', value: `${user.co2Saved.toFixed(1)} kg`, green: true }].map((stat) => <Card key={stat.label} className="p-3 text-center"><p className={`text-lg font-bold ${stat.green ? 'text-emerald-700' : 'text-brand-700'}`}>{stat.value}</p><p className="mt-1 text-[11px] text-gray-500">{stat.label}</p></Card>)}</div>

        <Card>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold text-ink-900">Account details</h2><Icon name="edit" className="text-gray-400" size={18} /></div>
          <form onSubmit={submitProfile} className="space-y-3"><Field label="Full name"><TextInput value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required /></Field><Field label="Phone"><TextInput value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} required /></Field><Field label="University"><TextInput value={profile.university} onChange={(event) => setProfile({ ...profile, university: event.target.value })} required /></Field><Field label="Home emirate"><SelectInput value={profile.emirate} onChange={(event) => setProfile({ ...profile, emirate: event.target.value as Emirate })}>{emirates.map((item) => <option key={item}>{item}</option>)}</SelectInput></Field>{error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}<Button type="submit" full>Save profile</Button></form>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between"><div><h2 className="text-base font-bold text-ink-900">Car details</h2><p className="mt-1 text-xs text-gray-500">{user.driver ? 'Used when you post rides' : 'Required to offer rides'}</p></div><Button variant="ghost" className="px-2" onClick={() => setEditingCar(!editingCar)}>{editingCar ? 'Close' : 'Edit'}</Button></div>
          {user.driver && !editingCar ? <div className="rounded-2xl bg-brand-50/60 p-4"><p className="font-semibold text-ink-900">{user.driver.car.make} {user.driver.car.model}</p><p className="mt-1 text-sm text-gray-600">{user.driver.car.color} · {user.driver.car.plate}</p><p className="mt-1 text-xs text-gray-500">{user.driver.car.emirate} · {user.driver.car.seats} seats</p><p className="mt-2 text-xs text-gray-500">Driver rating: ★ {user.driver.rating.toFixed(1)} {user.driver.verified ? '· Verified' : '· Verification pending'}</p></div> : <form onSubmit={submitCar} className="space-y-3"><div className="grid grid-cols-2 gap-3"><Field label="Make"><TextInput value={car.make} onChange={(event) => setCar({ ...car, make: event.target.value })} placeholder="Nissan" required /></Field><Field label="Model"><TextInput value={car.model} onChange={(event) => setCar({ ...car, model: event.target.value })} placeholder="Sunny" required /></Field><Field label="Color"><TextInput value={car.color} onChange={(event) => setCar({ ...car, color: event.target.value })} placeholder="White" required /></Field><Field label="Plate"><TextInput value={car.plate} onChange={(event) => setCar({ ...car, plate: event.target.value })} placeholder="D 12345" required /></Field></div><div className="grid grid-cols-2 gap-3"><Field label="Year (optional)"><TextInput inputMode="numeric" value={car.year || ''} onChange={(event) => setCar({ ...car, year: event.target.value })} placeholder="2019" /></Field><Field label="Seats"><TextInput type="number" min={1} max={8} value={car.seats} onChange={(event) => setCar({ ...car, seats: Number(event.target.value) })} required /></Field></div><Field label="Emirate"><SelectInput value={car.emirate} onChange={(event) => setCar({ ...car, emirate: event.target.value as Emirate })}>{emirates.map((item) => <option key={item}>{item}</option>)}</SelectInput></Field><Button type="submit" full>Save car details</Button></form>}
        </Card>

        <div className="space-y-2"><Button variant="secondary" full onClick={() => navigate('/impact')}><Icon name="leaf" size={17} className="text-emerald-600" />Eco impact & rewards</Button><Button variant="secondary" full onClick={() => navigate('/preferences')}><Icon name="settings" size={17} />Ride preferences</Button><Button variant="secondary" full onClick={() => navigate('/wallet')}><Icon name="wallet" size={17} />Wallet & payments</Button><Button variant="ghost" full onClick={() => { logout(); navigate('/auth') }}><Icon name="logout" size={17} />Log out</Button></div>
      </div>
    </div>
  )
}

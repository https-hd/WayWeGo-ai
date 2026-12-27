import { useState } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { Button, EmptyState, PageHeader } from '../components/UI'
import { Icon } from '../components/Icon'
import { RideCard } from '../components/RideCard'

type Filter = 'upcoming' | 'active' | 'past'

export function DriverRidesPage() {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  const [filter, setFilter] = useState<Filter>('upcoming')
  if (!user) return null
  const own = rides.filter((ride) => ride.driverId === user.id)
  const filtered = own.filter((ride) => {
    if (filter === 'active') return ride.status === 'started'
    if (filter === 'past') return ['completed', 'cancelled'].includes(ride.status)
    return ride.status === 'open'
  })
  const pending = own.flatMap((ride) => ride.requests.filter((request) => request.status === 'pending'))

  return (
    <div>
      <PageHeader title="My drives" subtitle="Post rides and manage riders" onBack={() => navigate('/')} right={<button type="button" onClick={() => navigate(user.driver ? '/driver/post' : '/profile')} className="rounded-2xl bg-brand-800 p-2.5 text-white shadow-card" aria-label="Post a ride"><Icon name="plus" /></button>} />
      <div className="space-y-5 px-4 py-5">
        {!user.driver ? (
          <EmptyState icon="car" title="Add your car first" description="Your car details are needed before you can post a ride and accept riders." action={<Button onClick={() => navigate('/profile')}>Add car details</Button>} />
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              {[{ label: 'Open', value: own.filter((ride) => ride.status === 'open').length }, { label: 'Active', value: own.filter((ride) => ride.status === 'started').length }, { label: 'Pending', value: pending.length }].map((item) => <div key={item.label} className="rounded-2xl border border-[#e7ede6] bg-white p-3 text-center shadow-card"><p className="text-xl font-bold text-ink-900">{item.value}</p><p className="text-xs text-gray-500">{item.label}</p></div>)}
            </div>
            <Button full onClick={() => navigate('/driver/post')}><Icon name="plus" size={18} />Post a new ride</Button>
            <div className="grid grid-cols-3 rounded-2xl bg-[#edf1eb] p-1">
              {(['upcoming', 'active', 'past'] as Filter[]).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-xl py-2.5 text-xs font-semibold capitalize ${filter === item ? 'bg-white text-brand-800 shadow-sm' : 'text-gray-500'}`}>{item}</button>)}
            </div>
            {filtered.length === 0 ? <EmptyState icon="car" title={`No ${filter} rides`} description={filter === 'upcoming' ? 'Post a ride and riders can request a seat.' : 'Rides will appear here as their status changes.'} action={filter === 'upcoming' ? <Button onClick={() => navigate('/driver/post')}>Post a ride</Button> : undefined} /> : filtered.map((ride) => <RideCard key={ride.id} ride={ride} showDriver={false} onClick={() => navigate(`/driver/ride/${ride.id}`)} footer={<div className="flex gap-2"><Button variant="secondary" className="flex-1" onClick={() => navigate(`/driver/ride/${ride.id}`)}>Manage ride</Button>{ride.requests.some((request) => request.status === 'pending') && <Button className="flex-1" onClick={() => navigate('/requests')}>Review requests</Button>}</div>} />)}
          </>
        )}
      </div>
    </div>
  )
}

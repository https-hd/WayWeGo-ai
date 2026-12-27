import { useState } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { formatDate, formatTime, money, requestTotal } from '../utils'
import { Avatar, Button, Card, EmptyState, PageHeader, StatusBadge } from '../components/UI'
import { Icon } from '../components/Icon'

export function RequestsPage() {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  const respondRequest = useAppStore((state) => state.respondRequest)
  const cancelRequest = useAppStore((state) => state.cancelRequest)
  const [tab, setTab] = useState<'review' | 'sent'>('review')
  if (!user) return null
  const review = rides
    .filter((ride) => ride.driverId === user.id)
    .flatMap((ride) => ride.requests.filter((request) => request.status === 'pending').map((request) => ({ ride, request })))
  const sent = rides
    .flatMap((ride) => ride.requests.filter((request) => request.riderId === user.id && ['pending', 'accepted', 'boarded'].includes(request.status)).map((request) => ({ ride, request })))
  const items = tab === 'review' ? review : sent

  return (
    <div>
      <PageHeader title="Requests" subtitle="Review riders and track your bookings" onBack={() => navigate('/')} />
      <div className="space-y-5 px-4 py-5">
        <div className="grid grid-cols-2 rounded-2xl bg-[#edf1eb] p-1">{([{ id: 'review', label: `To review (${review.length})` }, { id: 'sent', label: `My requests (${sent.length})` }] as const).map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`rounded-xl py-2.5 text-xs font-semibold ${tab === item.id ? 'bg-white text-brand-800 shadow-sm' : 'text-gray-500'}`}>{item.label}</button>)}</div>
        {items.length === 0 ? <EmptyState icon="users" title={tab === 'review' ? 'No requests to review' : 'No active requests'} description={tab === 'review' ? 'When a rider asks to join one of your rides, it will appear here.' : 'Find a ride and send your first request.'} action={tab === 'sent' ? <Button onClick={() => navigate('/rider/search')}>Find a ride</Button> : undefined} /> : <div className="space-y-3">{items.map(({ ride, request }) => {
          const person = tab === 'review'
            ? { id: request.riderId, name: request.riderName }
            : { id: ride.driverId, name: ride.driverName }
          return <Card key={request.id} className="p-4">
            <div className="flex items-start gap-3">
              <Avatar name={person.name} userId={person.id} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2"><p className="font-semibold text-ink-900">{person.name}</p><StatusBadge status={request.status} /></div>
                <p className="mt-1 text-xs text-gray-500">{ride.from.name} → {ride.to.name}</p>
                <p className="mt-1 text-xs text-gray-500">{formatDate(ride.date)} · {formatTime(ride.time)}</p>
                <p className="mt-1 text-xs text-gray-500">{request.seats} seat{request.seats > 1 ? 's' : ''} · {money(requestTotal(ride, request))}</p>
                {request.ecoCreditApplied ? <p className="mt-1 text-xs font-medium text-emerald-700">{request.ecoCreditApplied.toFixed(2)} eco credits applied</p> : null}
              </div>
            </div>
            <Button variant="ghost" className="mt-2 min-h-9 px-2 py-1 text-xs" aria-label={`View ${person.name}'s profile`} onClick={() => navigate(`/user/${person.id}`)}><Icon name="user" size={14} />View profile</Button>
            {tab === 'review' ? <div className="mt-3 flex gap-2"><Button variant="danger" className="flex-1" onClick={() => respondRequest(ride.id, request.id, false)}>Decline</Button><Button className="flex-1" onClick={() => respondRequest(ride.id, request.id, true)}>Accept</Button></div> : <div className="mt-3 flex gap-2"><Button variant="secondary" className="flex-1" onClick={() => navigate(`/rider/ride/${ride.id}`)}>View ride</Button>{ride.status === 'open' && ['pending', 'accepted'].includes(request.status) && <Button variant="danger" className="flex-1" onClick={() => cancelRequest(ride.id, request.id)}>Cancel</Button>}</div>}
          </Card>
        })}</div>}
      </div>
    </div>
  )
}

import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { formatDate, formatTime, money } from '../utils'
import { Avatar, Badge, Button, EmptyState } from '../components/UI'
import { Icon } from '../components/Icon'
import { RideCard } from '../components/RideCard'

export function HomePage() {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  if (!user) return null
  const relevant = rides.filter((ride) =>
    ride.driverId === user.id || ride.requests.some((request) => request.riderId === user.id && ['pending', 'accepted', 'boarded'].includes(request.status)),
  )
  const upcoming = relevant
    .filter((ride) => ['open', 'started'].includes(ride.status))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 4)
  const pendingForDriver = rides
    .filter((ride) => ride.driverId === user.id)
    .flatMap((ride) => ride.requests.filter((request) => request.status === 'pending').map((request) => ({ ride, request })))
  const myRequests = rides
    .flatMap((ride) => ride.requests.filter((request) => request.riderId === user.id && ['pending', 'accepted', 'boarded'].includes(request.status)).map((request) => ({ ride, request })))

  return (
    <div className="space-y-5 px-4 pb-4">
      <section className="flex items-center gap-3 py-2">
        <Avatar name={user.name} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-500">Hello,</p>
          <h1 className="truncate text-2xl font-bold text-gray-900">{user.name.split(' ')[0]}!</h1>
          <p className="truncate text-xs text-gray-400">{user.university}</p>
        </div>
        <Badge tone="green"><Icon name="leaf" size={12} className="mr-1" />{user.co2Saved.toFixed(1)} kg CO₂</Badge>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => navigate('/rider/search')} className="rounded-2xl bg-brand-600 p-4 text-left text-white shadow-card transition hover:bg-brand-700">
          <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20"><Icon name="search" /></span>
          <span className="block font-bold">Find a ride</span>
          <span className="mt-1 block text-xs text-brand-100">Book your next trip</span>
        </button>
        <button type="button" onClick={() => navigate(user.driver ? '/driver/post' : '/profile')} className="rounded-2xl bg-teal-500 p-4 text-left text-white shadow-card transition hover:bg-teal-600">
          <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20"><Icon name="car" /></span>
          <span className="block font-bold">Offer a ride</span>
          <span className="mt-1 block text-xs text-teal-50">Share your journey</span>
        </button>
      </section>

      <button type="button" onClick={() => navigate('/wallet')} className="flex w-full items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-left transition hover:bg-brand-100">
        <span className="rounded-xl bg-white p-2 text-brand-600"><Icon name="wallet" /></span>
        <span className="flex-1"><span className="block text-xs text-brand-600">Your WayWeGo wallet</span><span className="block text-xl font-extrabold text-brand-800">{money(user.wallet.balance)}</span></span>
        <Icon name="forward" className="text-brand-500" />
      </button>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Your trips</h2>
          <button type="button" onClick={() => navigate('/requests')} className="text-xs font-semibold text-brand-600">View requests</button>
        </div>
        {upcoming.length === 0 ? (
          <EmptyState icon="car" title="No trips yet" description="Find a ride or offer your own journey to get started." action={<Button onClick={() => navigate('/rider/search')}>Find a ride</Button>} />
        ) : (
          <div className="space-y-3">
            {upcoming.map((ride) => (
              <RideCard key={ride.id} ride={ride} showDriver={ride.driverId !== user.id} onClick={() => navigate(ride.driverId === user.id ? `/driver/ride/${ride.id}` : `/rider/ride/${ride.id}`)} />
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => navigate('/requests')} aria-label="Review ride requests" className="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-card transition hover:border-brand-300 hover:shadow-md">
          <div className="flex items-center justify-between"><Icon name="users" className="text-amber-500" /><span className="text-2xl font-bold text-gray-900">{pendingForDriver.length}</span><Icon name="forward" size={17} className="text-gray-400" /></div>
          <p className="mt-2 text-sm font-semibold text-gray-800">Requests to review</p>
        </button>
        <button type="button" onClick={() => navigate('/requests')} aria-label="Track ride requests" className="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-card transition hover:border-brand-300 hover:shadow-md">
          <div className="flex items-center justify-between"><Icon name="clock" className="text-brand-500" /><span className="text-2xl font-bold text-gray-900">{myRequests.length}</span><Icon name="forward" size={17} className="text-gray-400" /></div>
          <p className="mt-2 text-sm font-semibold text-gray-800">Your requests</p>
        </button>
      </section>

      <button type="button" onClick={() => navigate('/impact')} aria-label="View eco impact and rewards" className="flex w-full items-start gap-3 rounded-2xl border border-gray-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 text-left shadow-card transition hover:border-emerald-300 hover:shadow-md">
        <span className="rounded-xl bg-white p-2 text-emerald-600"><Icon name="leaf" /></span>
        <span className="min-w-0 flex-1"><span className="block font-bold text-emerald-900">Small trips. Real impact.</span><span className="mt-1 block text-xs leading-relaxed text-emerald-700">You’ve saved an estimated {user.co2Saved.toFixed(1)} kg of CO₂ and have {(user.ecoCredits || 0).toFixed(1)} eco credits. Estimates are based on distance.</span></span>
        <Icon name="forward" size={18} className="mt-1 shrink-0 text-emerald-600" />
      </button>
      <p className="text-center text-[11px] text-gray-400">Next trip: {upcoming[0] ? `${formatDate(upcoming[0].date)} at ${formatTime(upcoming[0].time)}` : 'not scheduled'}</p>
    </div>
  )
}

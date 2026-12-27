import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { formatDate, formatTime, getEcoRank, money } from '../utils'
import { Avatar, Badge, Button, EmptyState } from '../components/UI'
import { Icon } from '../components/Icon'
import { RideCard } from '../components/RideCard'
import { EmojiIcon } from '../components/EmojiIcon'

export function HomePage() {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  if (!user) return null
  const ecoRank = getEcoRank(user)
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
      <section className="flex items-center gap-3 py-1">
        <Avatar name={user.name} size="lg" src={user.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-gray-400">Good to see you,</p>
          <h1 className="truncate text-2xl font-bold tracking-tight text-ink-900">{user.name.split(' ')[0]}!</h1>
          <p className="mt-0.5 text-[11px] leading-snug text-gray-400">{user.university}</p>
        </div>
        <Badge tone="green"><Icon name="leaf" size={12} className="mr-1" />{user.co2Saved.toFixed(1)} kg CO₂</Badge>
      </section>

      <section className="relative isolate min-h-[230px] overflow-hidden rounded-[30px] bg-brand-900 text-white shadow-float">
        <img src="./images/waywego-home-bmw-friends-final.jpg" alt="Friends laughing and talking in a black BMW as the driver looks at the road" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: 'center 35%', filter: 'brightness(0.9)' }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[85%] bg-gradient-to-t from-[#160F12]/90 via-[#160F12]/60 to-transparent" />
        <span className="absolute left-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-white/30 bg-[#4E1220]/75 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md"><Icon name="users" size={12} />Carpooling, together</span>
        <div className="relative z-10 flex min-h-[230px] flex-col justify-end p-3">
          <div style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.8), 0 2px 12px rgba(0, 0, 0, 0.45)' }}>
            <h2 className="text-lg font-semibold leading-tight tracking-[-0.02em]">Your seat is waiting.</h2>
            <p className="mt-1 text-[11px] font-normal leading-relaxed text-white/95">Good company makes every journey better.</p>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => navigate('/rider/search')} className="flex min-w-0 items-center gap-2 rounded-2xl bg-lime-300 p-2 text-left text-ink-900 shadow-sm transition hover:bg-lime-200">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-900 shadow-sm"><Icon name="search" size={17} /></span>
              <span className="min-w-0 whitespace-nowrap text-[11px] font-semibold min-[360px]:text-xs">Find a ride</span>
            </button>
            <button type="button" onClick={() => navigate(user.driver ? '/driver/post' : '/profile')} className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/20 bg-[#4E1220]/70 p-2 text-left text-white backdrop-blur-sm transition hover:bg-[#4E1220]/80">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-900 shadow-sm"><Icon name="car" size={17} /></span>
              <span className="min-w-0 whitespace-nowrap text-[11px] font-semibold min-[360px]:text-xs">Offer a ride</span>
            </button>
          </div>
        </div>
      </section>

      <button type="button" onClick={() => navigate('/wallet')} className="flex w-full items-center gap-3 rounded-3xl border border-brand-100 bg-brand-50 p-4 text-left transition hover:bg-brand-100">
        <span className="rounded-2xl bg-white p-2.5 text-brand-700 shadow-card"><Icon name="wallet" /></span>
        <span className="flex-1"><span className="block text-xs font-medium text-brand-700">Your WayWeGo wallet</span><span className="block text-xl font-bold text-brand-900">{money(user.wallet.balance)}</span></span>
        <Icon name="forward" className="text-brand-500" />
      </button>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-ink-900">Your trips</h2>
          <button type="button" onClick={() => navigate('/requests')} className="text-xs font-bold text-brand-700">View requests</button>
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
        <button type="button" onClick={() => navigate('/requests')} aria-label="Review ride requests" className="rounded-3xl border border-[#e3ebe3] bg-white p-4 text-left shadow-card transition hover:border-brand-300">
          <div className="flex items-center justify-between"><span className="rounded-xl bg-amber-50 p-2 text-amber-600"><Icon name="users" /></span><span className="text-2xl font-bold text-ink-900">{pendingForDriver.length}</span><Icon name="forward" size={17} className="text-gray-400" /></div>
          <p className="mt-3 text-sm font-bold text-ink-800">Requests to review</p>
        </button>
        <button type="button" onClick={() => navigate('/requests')} aria-label="Track ride requests" className="rounded-3xl border border-[#e3ebe3] bg-white p-4 text-left shadow-card transition hover:border-brand-300">
          <div className="flex items-center justify-between"><span className="rounded-xl bg-brand-50 p-2 text-brand-700"><Icon name="clock" /></span><span className="text-2xl font-bold text-ink-900">{myRequests.length}</span><Icon name="forward" size={17} className="text-gray-400" /></div>
          <p className="mt-3 text-sm font-bold text-ink-800">Your requests</p>
        </button>
      </section>

      <button type="button" onClick={() => navigate('/impact')} aria-label="View eco impact and rewards" className="flex w-full items-start gap-3 rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-emerald-100 p-4 text-left shadow-card transition hover:border-emerald-300">
        <span className="rounded-2xl bg-white p-2.5 text-emerald-600 shadow-card"><Icon name="leaf" /></span>
        <span className="min-w-0 flex-1"><span className="block font-bold text-emerald-950">Small trips. Real impact.</span><span className="mt-1 block text-xs leading-relaxed text-emerald-700">You’ve saved an estimated {user.co2Saved.toFixed(1)} kg of CO₂ and have {(user.ecoCredits || 0).toFixed(1)} eco credits. Estimates are based on distance.<span className="mt-1 block font-semibold"><EmojiIcon value={ecoRank.emoji} size={13} /> {ecoRank.title} · {ecoRank.xp} Eco XP</span></span></span>
        <Icon name="forward" size={18} className="mt-1 shrink-0 text-emerald-600" />
      </button>
      <p className="text-center text-[11px] text-gray-400">Next trip: {upcoming[0] ? `${formatDate(upcoming[0].date)} at ${formatTime(upcoming[0].time)}` : 'not scheduled'}</p>
    </div>
  )
}

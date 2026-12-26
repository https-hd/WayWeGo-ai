import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { formatDate, formatTime, getPlace, preferenceLabels } from '../utils'
import { Button, EmptyState, PageHeader } from '../components/UI'
import { RideCard } from '../components/RideCard'

export function MatchesPage({ query }: { query: URLSearchParams }) {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  const fromId = query.get('from') || ''
  const toId = query.get('to') || ''
  const date = query.get('date') || ''
  const time = query.get('time') || ''
  const seats = Number(query.get('seats') || 1)
  const from = getPlace(fromId)
  const to = getPlace(toId)
  const preferenceScore = (ride: (typeof rides)[number]) => preferenceLabels.reduce((score, item) => {
    const riderValue = item.key === 'noSmoking' ? user?.riderPrefs.noSmoking : Boolean(user?.riderPrefs[item.key])
    const driverValue = item.key === 'noSmoking' ? ride.prefs.noSmoking : Boolean(ride.prefs[item.key])
    return score + (riderValue === driverValue ? 1 : 0)
  }, 0)
  const matches = rides
    .filter((ride) => ride.status === 'open' && ride.driverId !== user?.id && ride.from.id === fromId && ride.to.id === toId && ride.date === date && (!time || ride.time === time) && ride.seatsLeft >= seats && (!user?.riderPrefs.noSmoking || ride.prefs.noSmoking))
    .sort((a, b) => preferenceScore(b) - preferenceScore(a) || a.pricePerSeat - b.pricePerSeat || b.driverRating - a.driverRating)

  return (
    <div>
      <PageHeader title="Matches for you" subtitle={from && to ? `${from.name} → ${to.name}` : 'Your ride search'} onBack={() => navigate('/rider/search')} />
      <div className="space-y-4 px-4 py-5">
        <div className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          <p className="font-semibold">{date ? formatDate(date) : 'Any date'}{time ? ` · ${formatTime(time)}` : ''}</p>
          <p className="mt-0.5 text-xs text-brand-600">{seats} seat{seats > 1 ? 's' : ''} · {matches.length} match{matches.length === 1 ? '' : 'es'}</p>
        </div>
        {matches.length === 0 ? (
          <EmptyState icon="search" title="No exact matches yet" description="Try another date, route, or fewer seats. You can also check back as drivers post new rides." action={<Button onClick={() => navigate('/rider/search')}>Change search</Button>} />
        ) : (
          matches.map((ride) => (
            <RideCard key={ride.id} ride={ride} onClick={() => navigate(`/rider/ride/${ride.id}?from=${fromId}&to=${toId}&date=${date}&time=${time}&seats=${seats}`)} />
          ))
        )}
        <p className="text-center text-xs text-gray-400">Open rides with matching route, date, departure time and seats are shown, ranked by preference fit.</p>
      </div>
    </div>
  )
}

import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { VIBE_OPTIONS, formatDate, formatTime, getPlace, parseRideVibe, parseSeatCount, preferenceLabels, preferencesWith, vibeMatchScore } from '../utils'
import { Button, EmptyState, PageHeader } from '../components/UI'
import { RideCard } from '../components/RideCard'
import { EmojiIcon } from '../components/EmojiIcon'

export function MatchesPage({ query }: { query: URLSearchParams }) {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  const fromId = query.get('from') || ''
  const toId = query.get('to') || ''
  const date = query.get('date') || ''
  const time = query.get('time') || ''
  const seats = parseSeatCount(query.get('seats'))
  const requestedVibe = parseRideVibe(query.get('vibe'))
  const vibeOption = VIBE_OPTIONS.find((option) => option.id === requestedVibe)
  const from = getPlace(fromId)
  const to = getPlace(toId)
  const riderPrefs = preferencesWith(user?.riderPrefs || {})
  const preferenceScore = (ride: (typeof rides)[number]) => {
    const ridePrefs = preferencesWith(ride.prefs || {})
    return preferenceLabels.reduce((score, item) => {
      const riderValue = item.key === 'noSmoking' ? riderPrefs.noSmoking : Boolean(riderPrefs[item.key])
      const driverValue = item.key === 'noSmoking' ? ridePrefs.noSmoking : Boolean(ridePrefs[item.key])
      return score + (riderValue === driverValue ? 1 : 0)
    }, 0)
  }
  const matches = rides
    .filter((ride) => {
      const ridePrefs = preferencesWith(ride.prefs || {})
      return ride.status === 'open' && ride.driverId !== user?.id && ride.from.id === fromId && ride.to.id === toId && ride.date === date && (!time || ride.time === time) && ride.seatsLeft >= seats && (!riderPrefs.noSmoking || ridePrefs.noSmoking)
    })
    .sort((a, b) => vibeMatchScore(b.prefs, requestedVibe) - vibeMatchScore(a.prefs, requestedVibe) || preferenceScore(b) - preferenceScore(a) || a.pricePerSeat - b.pricePerSeat || b.driverRating - a.driverRating)

  return (
    <div>
      <PageHeader title="Matches for you" subtitle={from && to ? `${from.name} → ${to.name}` : 'Your ride search'} onBack={() => navigate('/rider/search')} />
      <div className="space-y-5 px-4 py-5">
        <div className="rounded-3xl border border-brand-100 bg-brand-50 px-4 py-3.5 text-sm text-brand-800">
          <p className="font-semibold">{date ? formatDate(date) : 'Any date'}{time ? ` · ${formatTime(time)}` : ''}</p>
          <p className="mt-0.5 text-xs text-brand-600">{seats} seat{seats > 1 ? 's' : ''} · {matches.length} match{matches.length === 1 ? '' : 'es'}</p>
          {requestedVibe !== 'any' && vibeOption && <p className="mt-1 text-xs font-semibold text-brand-700"><EmojiIcon value={vibeOption.emoji} size={14} /> {vibeOption.label} energy · vibe matches first</p>}
        </div>
        {matches.length === 0 ? (
          <EmptyState icon="search" title="No exact matches yet" description="Try another date, route, or fewer seats. You can also check back as drivers post new rides." action={<Button onClick={() => navigate('/rider/search')}>Change search</Button>} />
        ) : (
          matches.map((ride) => (
            <RideCard key={ride.id} ride={ride} requestedVibe={requestedVibe} onClick={() => navigate(`/rider/ride/${ride.id}?from=${fromId}&to=${toId}&date=${date}&time=${time}&seats=${seats}&vibe=${requestedVibe}`)} />
          ))
        )}
        <p className="text-center text-xs text-gray-400">Open rides with matching route, date, departure time and seats are shown, ranked by preference fit.</p>
      </div>
    </div>
  )
}

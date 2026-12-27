import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { CO2_KG_PER_KM, ECO_CREDIT_KG_RATE, estimatedCo2Saved, estimatedEcoCredits, formatDate, formatTime, getEcoBadges, getEcoRank } from '../utils'
import { Button, Card, EmptyState, PageHeader } from '../components/UI'
import { Icon } from '../components/Icon'
import { EmojiIcon } from '../components/EmojiIcon'

const ecoLabels = { earn: 'Earned', redeem: 'Used for a ride', restore: 'Restored' } as const

export function ImpactPage() {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  if (!user) return null

  const ecoRank = getEcoRank(user)
  const ecoBadges = getEcoBadges(user)
  const completedRides = rides
    .filter((ride) => ride.status === 'completed' && (
      ride.driverId === user.id || ride.requests.some((request) => request.riderId === user.id && ['accepted', 'boarded'].includes(request.status))
    ))
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
  const ecoTransactions = user.ecoTransactions || []

  return (
    <div>
      <PageHeader title="Your eco impact" subtitle="CO₂ saved and carpool rewards" onBack={() => navigate('/')} />
      <div className="space-y-4 px-4 py-5">
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-emerald-900 to-emerald-700 p-5 text-white">
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-300/10" />
          <div className="relative flex items-center justify-between"><p className="text-sm text-emerald-100">Your environmental impact</p><span className="rounded-2xl bg-white/10 p-2 text-emerald-300"><Icon name="leaf" size={24} /></span></div>
          <p className="relative mt-3 text-3xl font-black tracking-tight">{user.co2Saved.toFixed(2)} kg CO₂</p>
          <p className="relative mt-1 text-sm text-emerald-100">estimated saved through carpooling</p>
          <div className="relative mt-4 rounded-2xl bg-white/10 p-3"><p className="text-xs text-emerald-100">Available eco credits</p><p className="mt-1 text-xl font-black text-emerald-200">{(user.ecoCredits || 0).toFixed(2)} credits</p></div>
        </Card>

        <Card className="overflow-hidden border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wide text-emerald-600">Eco XP quest</p><h2 className="mt-1 text-lg font-extrabold text-ink-900"><EmojiIcon value={ecoRank.emoji} size={20} /> {ecoRank.title}</h2><p className="mt-1 text-xs font-medium text-emerald-700">Level {ecoRank.level} · {ecoRank.xp} Eco XP</p></div>
            <span className="rounded-2xl bg-white p-2 text-emerald-700 shadow-card"><EmojiIcon value={ecoRank.emoji} size={24} /></span>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/80" role="progressbar" aria-label="Eco XP progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={ecoRank.progress}><div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400" style={{ width: `${ecoRank.progress}%` }} /></div>
          <p className="mt-2 text-xs font-medium text-emerald-700">{ecoRank.nextXp ? `${Math.max(0, ecoRank.nextXp - ecoRank.xp)} XP to the next level` : 'Max level unlocked. You legend.'}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {ecoBadges.map((badge) => (
              <div key={badge.id} className={`flex items-center gap-2 rounded-2xl border p-2.5 ${badge.earned ? 'border-emerald-200 bg-white' : 'border-dashed border-emerald-200 bg-white/50 opacity-60'}`}>
                <EmojiIcon value={badge.emoji} size={20} /><div><p className="text-xs font-semibold text-ink-900">{badge.label}</p><p className="text-[10px] text-emerald-600">{badge.earned ? 'Unlocked' : 'Keep going'}</p></div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4"><p className="text-2xl font-black text-emerald-700">{user.tripsTaken + user.tripsGiven}</p><p className="mt-1 text-xs text-gray-500">Carpool trips</p></Card>
          <Card className="p-4"><p className="text-2xl font-black text-emerald-700">{completedRides.length}</p><p className="mt-1 text-xs text-gray-500">Impact history entries</p></Card>
        </div>

        <Card className="border-emerald-100 bg-emerald-50/60">
          <h2 className="flex items-center gap-2 font-bold text-emerald-900"><Icon name="leaf" size={18} />How eco credits work</h2>
          <p className="mt-2 text-sm leading-relaxed text-emerald-800">Demo estimate: route distance × {CO2_KG_PER_KM} kg CO₂ per km. Each participant in a completed carpool earns {ECO_CREDIT_KG_RATE} eco credit per kg saved.</p>
          <p className="mt-2 text-xs leading-relaxed text-emerald-700">Use 1 credit as AED 1 off a future ride payment. Eco credits are separate from your payment wallet.</p>
        </Card>

        <section>
          <h2 className="mb-3 text-lg font-extrabold tracking-tight text-ink-900">Completed carpools</h2>
          {completedRides.length === 0 ? (
            <EmptyState icon="leaf" title="No completed carpools yet" description="Complete a ride to record your CO₂ savings and earn eco credits." action={<Button onClick={() => navigate('/rider/search')}>Find a ride</Button>} />
          ) : (
            <div className="space-y-3">{completedRides.map((ride) => {
              const role = ride.driverId === user.id ? 'Driver' : 'Rider'
              const co2 = ride.co2Saved ?? estimatedCo2Saved(ride)
              const credits = ride.ecoCreditsAwarded ?? estimatedEcoCredits(ride)
              return <Card key={ride.id} className="p-4"><div className="flex items-start gap-3"><span className="rounded-2xl bg-emerald-50 p-2 text-emerald-700"><Icon name="leaf" size={18} /></span><div className="min-w-0 flex-1"><p className="font-semibold text-ink-900">{ride.from.name} → {ride.to.name}</p><p className="mt-1 text-xs text-gray-500">{formatDate(ride.date)} · {formatTime(ride.time)} · {role}</p></div></div><div className="mt-3 flex gap-4 text-xs font-semibold text-emerald-700"><span>+{co2.toFixed(2)} kg CO₂</span><span>+{credits.toFixed(2)} eco credits</span></div></Card>
            })}</div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-lg font-extrabold tracking-tight text-ink-900">Eco credit activity</h2>
          <Card className="p-0 divide-y divide-gray-100">{ecoTransactions.length === 0 ? <p className="p-4 text-sm text-gray-500">No eco credit activity yet.</p> : ecoTransactions.slice(0, 10).map((transaction) => <div key={transaction.id} className="flex items-start gap-3 p-4"><span className={`rounded-2xl p-2 ${transaction.type === 'redeem' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-700'}`}><Icon name={transaction.type === 'redeem' ? 'wallet' : 'leaf'} size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink-800">{ecoLabels[transaction.type]}</p><p className="mt-0.5 text-xs leading-relaxed text-gray-500">{transaction.note}</p><p className="mt-1 text-[11px] text-gray-400">{new Date(transaction.at).toLocaleDateString('en-AE', { day: 'numeric', month: 'short' })}</p></div><p className={`text-sm font-bold ${transaction.type === 'redeem' ? 'text-amber-600' : 'text-emerald-700'}`}>{transaction.type === 'redeem' ? '−' : '+'}{transaction.amount.toFixed(2)}</p></div>)}</Card>
        </section>

        <Button full onClick={() => navigate('/rider/search')}><Icon name="search" size={17} />Find a carpool</Button>
      </div>
    </div>
  )
}

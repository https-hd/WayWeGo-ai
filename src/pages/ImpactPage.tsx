import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { CO2_KG_PER_KM, ECO_CREDIT_KG_RATE, estimatedCo2Saved, estimatedEcoCredits, formatDate, formatTime } from '../utils'
import { Button, Card, EmptyState, PageHeader } from '../components/UI'
import { Icon } from '../components/Icon'

const ecoLabels = { earn: 'Earned', redeem: 'Used for a ride', restore: 'Restored' } as const

export function ImpactPage() {
  const user = useCurrentUser()
  const rides = useAppStore((state) => state.rides)
  if (!user) return null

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
        <Card className="bg-gradient-to-br from-emerald-600 to-teal-500 p-5 text-white">
          <div className="flex items-center justify-between"><p className="text-sm text-emerald-50">Your environmental impact</p><Icon name="leaf" size={26} /></div>
          <p className="mt-3 text-3xl font-extrabold">{user.co2Saved.toFixed(2)} kg CO₂</p>
          <p className="mt-1 text-sm text-emerald-50">estimated saved through carpooling</p>
          <div className="mt-4 rounded-xl bg-white/15 p-3"><p className="text-xs text-emerald-50">Available eco credits</p><p className="mt-1 text-xl font-bold">{(user.ecoCredits || 0).toFixed(2)} credits</p></div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4"><p className="text-2xl font-bold text-emerald-700">{user.tripsTaken + user.tripsGiven}</p><p className="mt-1 text-xs text-gray-500">Carpool trips</p></Card>
          <Card className="p-4"><p className="text-2xl font-bold text-emerald-700">{completedRides.length}</p><p className="mt-1 text-xs text-gray-500">Impact history entries</p></Card>
        </div>

        <Card className="border-emerald-100 bg-emerald-50/40">
          <h2 className="flex items-center gap-2 font-bold text-emerald-900"><Icon name="leaf" size={18} />How eco credits work</h2>
          <p className="mt-2 text-sm leading-relaxed text-emerald-800">Demo estimate: route distance × {CO2_KG_PER_KM} kg CO₂ per km. Each participant in a completed carpool earns {ECO_CREDIT_KG_RATE} eco credit per kg saved.</p>
          <p className="mt-2 text-xs leading-relaxed text-emerald-700">Use 1 credit as AED 1 off a future ride payment. Eco credits are separate from your payment wallet.</p>
        </Card>

        <section>
          <h2 className="mb-3 text-base font-bold text-gray-900">Completed carpools</h2>
          {completedRides.length === 0 ? (
            <EmptyState icon="leaf" title="No completed carpools yet" description="Complete a ride to record your CO₂ savings and earn eco credits." action={<Button onClick={() => navigate('/rider/search')}>Find a ride</Button>} />
          ) : (
            <div className="space-y-3">{completedRides.map((ride) => {
              const role = ride.driverId === user.id ? 'Driver' : 'Rider'
              const co2 = ride.co2Saved ?? estimatedCo2Saved(ride)
              const credits = ride.ecoCreditsAwarded ?? estimatedEcoCredits(ride)
              return <Card key={ride.id} className="p-4"><div className="flex items-start gap-3"><span className="rounded-xl bg-emerald-50 p-2 text-emerald-600"><Icon name="leaf" size={18} /></span><div className="min-w-0 flex-1"><p className="font-semibold text-gray-900">{ride.from.name} → {ride.to.name}</p><p className="mt-1 text-xs text-gray-500">{formatDate(ride.date)} · {formatTime(ride.time)} · {role}</p></div></div><div className="mt-3 flex gap-4 text-xs font-semibold text-emerald-700"><span>+{co2.toFixed(2)} kg CO₂</span><span>+{credits.toFixed(2)} eco credits</span></div></Card>
            })}</div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-gray-900">Eco credit activity</h2>
          <Card className="p-0 divide-y divide-gray-100">{ecoTransactions.length === 0 ? <p className="p-4 text-sm text-gray-500">No eco credit activity yet.</p> : ecoTransactions.slice(0, 10).map((transaction) => <div key={transaction.id} className="flex items-start gap-3 p-4"><span className={`rounded-lg p-2 ${transaction.type === 'redeem' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}><Icon name={transaction.type === 'redeem' ? 'wallet' : 'leaf'} size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-gray-800">{ecoLabels[transaction.type]}</p><p className="mt-0.5 text-xs leading-relaxed text-gray-500">{transaction.note}</p><p className="mt-1 text-[11px] text-gray-400">{new Date(transaction.at).toLocaleDateString('en-AE', { day: 'numeric', month: 'short' })}</p></div><p className={`text-sm font-bold ${transaction.type === 'redeem' ? 'text-amber-600' : 'text-emerald-600'}`}>{transaction.type === 'redeem' ? '−' : '+'}{transaction.amount.toFixed(2)}</p></div>)}</Card>
        </section>

        <Button full onClick={() => navigate('/rider/search')}><Icon name="search" size={17} />Find a carpool</Button>
      </div>
    </div>
  )
}

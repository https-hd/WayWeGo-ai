import { useState } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { estimatedCo2Saved, estimatedEcoCredits, formatDate, formatTime, makeBoardingPayload, money, parseSeatCount, preferenceLabels, preferenceSummary, requestTotal } from '../utils'
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, PageHeader, RatingInput, RouteMap, SelectInput, StatusBadge } from '../components/UI'
import { Icon } from '../components/Icon'
import { QRCodeImage } from '../components/QRCode'
import { RideChat } from '../components/RideChat'
import { EmojiIcon } from '../components/EmojiIcon'

export function RiderRidePage({ rideId, query }: { rideId: string; query: URLSearchParams }) {
  const user = useCurrentUser()
  const ride = useAppStore((state) => state.rides.find((item) => item.id === rideId))
  const sendRequest = useAppStore((state) => state.sendRequest)
  const cancelRequest = useAppStore((state) => state.cancelRequest)
  const rateRide = useAppStore((state) => state.rateRide)
  const notify = useAppStore((state) => state.notify)
  const [seats, setSeats] = useState(parseSeatCount(query.get('seats')))
  const [rating, setRating] = useState(5)
  const [rateOpen, setRateOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [useEcoCredits, setUseEcoCredits] = useState(false)
  if (!user) return null
  if (!ride) return <div><PageHeader title="Ride not found" onBack={() => navigate('/')} /><div className="p-4"><EmptyState title="This ride is unavailable" description="It may have been removed or the link is no longer valid." action={<Button onClick={() => navigate('/rider/search')}>Find another ride</Button>} /></div></div>

  const request = ride.requests.find((item) => item.riderId === user.id && ['pending', 'accepted', 'boarded'].includes(item.status))
  const canRequest = ride.status === 'open' && ride.driverId !== user.id && !request && ride.seatsLeft > 0
  const selectedSeats = Math.min(Math.max(1, seats), Math.max(1, ride.seatsLeft))
  const payload = request ? makeBoardingPayload(ride.id, user.id, request.qrToken) : ''
  const total = request ? requestTotal(ride, request) : Math.round(ride.pricePerSeat * selectedSeats * 100) / 100
  const appliedEcoCredits = request?.ecoCreditApplied || 0
  const availableEcoCredits = user.ecoCredits || 0
  const walletCharge = request ? Math.round(Math.max(0, total - appliedEcoCredits) * 100) / 100 : total
  const ecoCreditDiscount = !request && useEcoCredits ? Math.round(Math.min(availableEcoCredits, total) * 100) / 100 : 0
  const walletDue = Math.round(Math.max(0, total - ecoCreditDiscount) * 100) / 100
  const walletShortfall = Math.max(0, Math.round((walletDue - user.wallet.balance) * 100) / 100)
  const preferences = preferenceLabels.filter((item) => item.key === 'noSmoking' ? ride.prefs.noSmoking : Boolean(ride.prefs[item.key]))

  const submitRequest = () => {
    const result = sendRequest(ride.id, selectedSeats, user.riderPrefs, useEcoCredits)
    if (result.ok) {
      setReviewOpen(false)
      setRateOpen(false)
    }
  }
  const copyPayload = () => {
    if (navigator.clipboard) void navigator.clipboard.writeText(payload)
    notify('info', 'Boarding code ready. The driver can scan this QR code.')
  }

  return (
    <div>
      <PageHeader title="Ride details" subtitle={`${ride.from.emirate} → ${ride.to.emirate}`} onBack={() => navigate('/rider/matches')} right={<StatusBadge status={ride.status} />} />
      <div className="space-y-4 px-4 py-5">
        <RouteMap from={ride.from} to={ride.to} />
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-xs font-medium uppercase tracking-wide text-gray-400">Your route</p><h2 className="mt-1 text-lg font-bold text-ink-900">{ride.from.name} <span className="text-brand-500">→</span> {ride.to.name}</h2><p className="mt-1 text-sm text-gray-500">{formatDate(ride.date)} at {formatTime(ride.time)}</p></div>
            <div className="text-right"><p className="text-lg font-extrabold text-brand-700">{money(ride.pricePerSeat)}</p><p className="text-xs text-gray-400">per seat</p></div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 text-sm">
            <div><p className="text-xs text-gray-400">Driver</p><p className="mt-1 font-medium text-ink-800">{ride.driverName} · ★ {ride.driverRating.toFixed(1)}</p></div>
            <div><p className="text-xs text-gray-400">Availability</p><p className="mt-1 font-medium text-ink-800">{ride.seatsLeft} of {ride.seatsTotal} seats left</p></div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3"><Avatar name={ride.driverName} userId={ride.driverId} /><div className="flex-1"><p className="font-semibold text-ink-900">{ride.driverName}</p><p className="text-xs text-gray-500">{ride.car.make} {ride.car.model} · {ride.car.color}</p></div><Badge tone="green">Verified</Badge></div>
          <div className="mt-3 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-600"><span className="font-semibold text-gray-700">Car:</span> {ride.car.plate} · {ride.car.emirate}<br /><span className="font-semibold text-gray-700">Seats:</span> {ride.car.seats} total</div>
          <Button variant="ghost" className="mt-2 min-h-9 px-2 py-1 text-xs" aria-label={`View ${ride.driverName}'s profile`} onClick={() => navigate(`/user/${ride.driverId}`)}><Icon name="user" size={14} />View driver profile</Button>
        </Card>

        <Card>
          <h3 className="text-sm font-bold text-ink-900">Ride preferences</h3>
          <div className="mt-3 flex flex-wrap gap-2">{preferences.length ? preferences.map((item) => <span key={item.key} className="rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-700"><EmojiIcon value={item.icon} size={13} /> {item.label}</span>) : <span className="text-sm text-gray-500">No special preferences</span>}</div>
          <p className="mt-3 text-xs text-gray-400">{preferenceSummary(ride.prefs)}</p>
        </Card>

        {request ? (
          <Card className="border-brand-200 bg-brand-50/40">
            <div className="flex items-center justify-between"><div><p className="text-sm font-bold text-brand-900">{request.status === 'pending' ? 'Request Sent' : 'Your request'}</p><p className="mt-1 text-xs text-brand-600">{request.seats} seat{request.seats > 1 ? 's' : ''} · {money(total)}</p></div><StatusBadge status={request.status} /></div>
            {appliedEcoCredits > 0 && <p className="mt-2 text-xs font-medium text-emerald-700">{appliedEcoCredits.toFixed(2)} eco credits applied to this ride.</p>}
            {request.status === 'pending' && <p className="mt-3 text-sm leading-relaxed text-gray-600">Your request was sent to {ride.driverName}. Waiting for approval; payment and any eco credits will be applied when the request is accepted.</p>}
            {request.status === 'accepted' && <p className="mt-3 text-sm leading-relaxed text-gray-600">You’re confirmed! {money(walletCharge)} has been charged to your wallet{appliedEcoCredits > 0 ? ` and ${appliedEcoCredits.toFixed(2)} eco credits were applied` : ''}. Show this QR code when the ride starts.</p>}
            {request.status === 'boarded' && <p className="mt-3 text-sm leading-relaxed text-emerald-700">You’re boarded. Enjoy the ride!</p>}
            {ride.status === 'completed' && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">Your impact: +{(ride.co2Saved ?? estimatedCo2Saved(ride)).toFixed(2)} kg CO₂ · +{(ride.ecoCreditsAwarded ?? estimatedEcoCredits(ride)).toFixed(2)} eco credits</p>}
            {(request.status === 'accepted' || request.status === 'boarded') && (
              <div className="mt-4 rounded-2xl bg-white p-4 text-center shadow-card">
                <div className="mx-auto w-fit rounded-xl border border-[#e3ebe3] p-2"><QRCodeImage value={payload} size={170} /></div>
                <p className="mt-3 text-sm font-semibold text-ink-800">Your boarding QR</p><p className="mt-1 text-xs text-gray-500">The driver scans this after starting the ride.</p>
                <Button variant="ghost" className="mt-2" onClick={copyPayload}><Icon name="qr" size={17} />Copy boarding code</Button>
              </div>
            )}
            {ride.status === 'open' && ['pending', 'accepted'].includes(request.status) && <Button variant="danger" full className="mt-4" onClick={() => cancelRequest(ride.id, request.id)}>Cancel request{request.status === 'accepted' ? ' & get refund' : ''}</Button>}
          </Card>
        ) : canRequest ? (
          <Card>
            <h3 className="text-base font-bold text-ink-900">Request a seat</h3>
            <p className="mt-1 text-xs text-gray-500">Your preferences will be shared with the driver.</p>
            <div className="mt-4"><Field label="Number of seats"><SelectInput value={selectedSeats} onChange={(event) => setSeats(Number(event.target.value))}>{Array.from({ length: ride.seatsLeft }, (_, index) => index + 1).map((number) => <option key={number} value={number}>{number}</option>)}</SelectInput></Field></div>
            <div className="my-4 flex items-center justify-between rounded-xl bg-gray-50 p-3"><span className="text-sm text-gray-600">Total</span><span className="text-lg font-bold text-brand-700">{money(total)}</span></div>
            <Button full onClick={() => setReviewOpen(true)}>Review request</Button>
            <p className="mt-2 text-center text-[11px] text-gray-400">You’ll confirm the details before sending. Payment is charged after the driver accepts.</p>
          </Card>
        ) : ride.status === 'open' && ride.driverId === user.id ? (
          <Button full onClick={() => navigate(`/driver/ride/${ride.id}`)}>Manage this ride as driver</Button>
        ) : ride.status === 'open' && ride.seatsLeft === 0 ? (
          <Card className="text-center"><h3 className="font-bold text-ink-900">This ride is full</h3><p className="mt-1 text-sm text-gray-500">All seats have been booked. Choose another ride from your matches.</p><Button variant="secondary" full className="mt-4" onClick={() => navigate('/rider/matches')}>View other rides</Button></Card>
        ) : null}

        <RideChat ride={ride} />

        {ride.status === 'completed' && request && request.riderRating === undefined && (
          <Card className="text-center"><h3 className="font-bold text-ink-900">How was your ride?</h3><p className="mt-1 text-xs text-gray-500">Rate {ride.driverName} to help the community.</p><div className="my-3"><RatingInput value={rating} onChange={setRating} /></div><Button full onClick={() => setRateOpen(true)}>Submit rating</Button></Card>
        )}
        {ride.status === 'completed' && request?.riderRating !== undefined && <Card className="text-center text-sm text-emerald-700"><Icon name="check" className="mr-1 inline" />You rated this ride {request.riderRating}/5. Thank you!</Card>}
      </div>

      {reviewOpen && (
        <Modal title="Review your request" onClose={() => setReviewOpen(false)}>
          <p className="text-sm leading-relaxed text-gray-500">Check the ride details before sending your request to {ride.driverName}.</p>
          <dl className="mt-4 space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Route</dt><dd className="text-right font-medium text-ink-900">{ride.from.name} → {ride.to.name}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">When</dt><dd className="text-right font-medium text-ink-900">{formatDate(ride.date)} · {formatTime(ride.time)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-gray-500">Seats</dt><dd className="font-medium text-ink-900">{selectedSeats}</dd></div>
            <div className="flex justify-between gap-4 border-t border-[#e3ebe3] pt-3"><dt className="text-gray-500">Total</dt><dd className="font-bold text-brand-700">{money(total)}</dd></div>
          </dl>
          <label className={`mt-3 flex items-start gap-3 rounded-xl border p-4 text-sm ${availableEcoCredits > 0 ? 'border-emerald-200 bg-emerald-50/50' : 'border-[#e3ebe3] bg-gray-50'}`}>
            <input type="checkbox" checked={useEcoCredits} disabled={availableEcoCredits <= 0} onChange={(event) => setUseEcoCredits(event.target.checked)} className="mt-0.5 h-4 w-4 accent-emerald-600" />
            <span><span className="block font-semibold text-ink-800">Use eco credits</span><span className="mt-1 block text-xs leading-relaxed text-gray-500">{availableEcoCredits > 0 ? `${availableEcoCredits.toFixed(2)} credits available · up to ${money(Math.min(availableEcoCredits, total))} off this ride` : 'Complete a carpool to earn eco credits.'}</span></span>
          </label>
          <div className="mt-3 rounded-xl border border-[#e3ebe3] p-4 text-sm">
            <div className="flex justify-between gap-4"><span className="text-gray-500">Wallet payment</span><span className="font-medium text-ink-900">{money(walletDue)}</span></div>
            {ecoCreditDiscount > 0 && <p className="mt-2 text-xs text-emerald-700">{ecoCreditDiscount.toFixed(2)} eco credits cover {money(ecoCreditDiscount)} of the ride price.</p>}
            {walletShortfall > 0 ? <p className="mt-2 text-xs leading-relaxed text-amber-700">You need {money(walletShortfall)} more before the driver can accept. You can top up now or later.</p> : <p className="mt-2 text-xs text-emerald-700">{walletDue === 0 ? 'Eco credits cover the full ride price.' : 'Your wallet has enough balance for the remaining payment.'}</p>}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-500"><span className="font-semibold text-gray-700">Preferences shared:</span> {preferenceSummary(user.riderPrefs)}</p>
          <p className="mt-2 text-xs leading-relaxed text-gray-400">No payment is taken now. You’ll be charged only if the driver accepts.</p>
          <Button full className="mt-4" onClick={submitRequest}>Confirm &amp; send request</Button>
          {walletShortfall > 0 && <Button variant="secondary" full className="mt-2" onClick={() => { setReviewOpen(false); navigate('/wallet') }}>Top up wallet</Button>}
        </Modal>
      )}

      {rateOpen && request && (
        <Modal title="Rate your driver" onClose={() => setRateOpen(false)}>
          <p className="text-center text-sm text-gray-500">Rate {ride.driverName} from 1 to 5 stars.</p><div className="my-5"><RatingInput value={rating} onChange={setRating} /></div><Button full onClick={() => { const result = rateRide(ride.id, request.id, rating); if (result.ok) setRateOpen(false) }}>Submit rating</Button>
        </Modal>
      )}
    </div>
  )
}

import { useState } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { estimatedCo2Saved, estimatedEcoCredits, formatDate, formatTime, makeBoardingPayload, money, parseBoardingPayload, preferenceLabels, requestTotal } from '../utils'
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, PageHeader, RatingInput, RouteMap, StatusBadge, TextInput } from '../components/UI'
import { Icon } from '../components/Icon'
import { QRScanner } from '../components/QRCode'
import { RideChat } from '../components/RideChat'
import { EmojiIcon } from '../components/EmojiIcon'

export function DriverRidePage({ rideId }: { rideId: string }) {
  const user = useCurrentUser()
  const ride = useAppStore((state) => state.rides.find((item) => item.id === rideId))
  const respondRequest = useAppStore((state) => state.respondRequest)
  const startRide = useAppStore((state) => state.startRide)
  const verifyBoarding = useAppStore((state) => state.verifyBoarding)
  const completeRide = useAppStore((state) => state.completeRide)
  const cancelRide = useAppStore((state) => state.cancelRide)
  const rateRide = useAppStore((state) => state.rateRide)
  const notify = useAppStore((state) => state.notify)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [payload, setPayload] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const [rateOpen, setRateOpen] = useState(false)
  const [selectedRequestId, setSelectedRequestId] = useState('')
  const [rating, setRating] = useState(5)
  if (!user) return null
  if (!ride || ride.driverId !== user.id) return <div><PageHeader title="Ride not available" onBack={() => navigate('/driver/rides')} /><div className="p-4"><EmptyState title="Ride not found" description="This ride does not belong to your driver account." action={<Button onClick={() => navigate('/driver/rides')}>My drives</Button>} /></div></div>

  const participants = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
  const pending = ride.requests.filter((request) => request.status === 'pending')
  const allBoarded = participants.length > 0 && participants.every((request) => request.status === 'boarded')
  const selectedRequest = ride.requests.find((request) => request.id === selectedRequestId)

  const verify = (value: string) => {
    const parsed = parseBoardingPayload(value)
    if (!parsed) return notify('error', 'Scan a valid WayWeGo boarding QR code.')
    if (parsed.rideId !== ride.id) return notify('error', 'This QR code belongs to a different ride.')
    const result = verifyBoarding(ride.id, parsed.riderId, parsed.token)
    if (result.ok) {
      setPayload('')
      setScannerOpen(false)
    }
  }
  const useDemoPayload = () => {
    const request = participants.find((item) => item.status === 'accepted')
    if (!request) return notify('info', 'No accepted rider is waiting for verification.')
    setPayload(makeBoardingPayload(ride.id, request.riderId, request.qrToken))
    notify('info', 'Demo rider QR inserted. Tap Verify to test the flow.')
  }
  const openRating = (requestId: string) => {
    setSelectedRequestId(requestId)
    setRating(5)
    setRateOpen(true)
  }

  return (
    <div>
      <PageHeader title="Manage ride" subtitle={`${ride.from.name} → ${ride.to.name}`} onBack={() => navigate('/driver/rides')} right={<StatusBadge status={ride.status} />} />
      <div className="space-y-5 px-4 py-5">
        <RouteMap from={ride.from} to={ride.to} />
        <Card>
          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium uppercase tracking-wide text-gray-400">Departure</p><h2 className="mt-1 text-lg font-bold text-ink-900">{formatDate(ride.date)} · {formatTime(ride.time)}</h2><p className="mt-1 text-sm text-gray-500">{ride.from.name} → {ride.to.name}</p></div><div className="text-right"><p className="text-lg font-extrabold text-brand-700">{money(ride.pricePerSeat)}</p><p className="text-xs text-gray-400">per seat</p></div></div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-3 text-center"><div><p className="text-lg font-bold text-ink-900">{ride.seatsLeft}</p><p className="text-[11px] text-gray-500">seats left</p></div><div><p className="text-lg font-bold text-ink-900">{participants.length}</p><p className="text-[11px] text-gray-500">riders</p></div><div><p className="text-lg font-bold text-ink-900">{pending.length}</p><p className="text-[11px] text-gray-500">pending</p></div></div>
        </Card>

        {ride.status === 'open' && (
          <Card className="border-amber-200 bg-amber-50/40">
            <h3 className="font-bold text-amber-900">Before you start</h3><p className="mt-1 text-sm leading-relaxed text-amber-700">Review and accept rider requests. Accepted seats are charged to the rider’s wallet immediately; cancelling an open ride refunds them.</p>
            <div className="mt-3 flex gap-2"><Button full onClick={() => startRide(ride.id)} disabled={participants.length === 0}><Icon name="car" size={17} />Start ride</Button><Button variant="danger" onClick={() => setCancelOpen(true)}>Cancel</Button></div>
            {participants.length === 0 && <p className="mt-2 text-xs text-amber-600">Accept at least one rider to enable Start ride.</p>}
          </Card>
        )}

        {ride.status === 'started' && (
          <Card className="border-brand-200 bg-brand-50/50">
            <div className="flex items-center gap-2"><span className="rounded-lg bg-white p-2 text-brand-700"><Icon name="qr" /></span><div><h3 className="font-bold text-brand-900">Verify every rider</h3><p className="text-xs text-brand-700">Scan each rider’s QR code before completing the trip.</p></div></div>
            <div className="mt-3 flex gap-2"><Button full onClick={() => setScannerOpen(true)}><Icon name="qr" size={17} />Open scanner</Button><Button variant="secondary" onClick={useDemoPayload}>Use demo QR</Button></div>
            <div className="mt-3"><Field label="Or paste a boarding code"><TextInput value={payload} onChange={(event) => setPayload(event.target.value)} placeholder="waywego://board/…" /></Field><Button variant="secondary" full className="mt-2" onClick={() => verify(payload)} disabled={!payload.trim()}>Verify code</Button></div>
            <p className="mt-3 text-xs text-brand-700">{participants.filter((request) => request.status === 'boarded').length} of {participants.length} riders boarded</p>
            <Button full className="mt-3" onClick={() => completeRide(ride.id)} disabled={!allBoarded}><Icon name="check" size={17} />Complete ride</Button>
            {!allBoarded && <p className="mt-2 text-xs text-brand-700">Complete is enabled after every accepted rider is verified.</p>}
          </Card>
        )}

        {ride.status === 'completed' && <Card className="border-emerald-200 bg-emerald-50/50"><div className="flex items-center gap-2 text-emerald-800"><Icon name="check" /><h3 className="font-bold">Trip completed</h3></div><p className="mt-1 text-sm text-emerald-700">The ride is complete. Rate your riders below to help other drivers.</p><p className="mt-3 rounded-xl bg-white p-3 text-xs font-medium text-emerald-700">Your impact: +{(ride.co2Saved ?? estimatedCo2Saved(ride)).toFixed(2)} kg CO₂ · +{(ride.ecoCreditsAwarded ?? estimatedEcoCredits(ride)).toFixed(2)} eco credits</p></Card>}

        <RideChat ride={ride} />

        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold text-ink-900">Requests</h2><Badge tone={pending.length ? 'amber' : 'gray'}>{pending.length} pending</Badge></div>
          {ride.requests.length === 0 ? <EmptyState icon="users" title="No requests yet" description="Riders will appear here after they request a seat." /> : <div className="space-y-3">{ride.requests.map((request) => {
            const prefs = preferenceLabels.filter((item) => item.key === 'noSmoking' ? request.prefs.noSmoking : Boolean(request.prefs[item.key])).slice(0, 4)
            return <Card key={request.id} className="p-4"><div className="flex items-start gap-3"><Avatar name={request.riderName} userId={request.riderId} /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="font-semibold text-ink-900">{request.riderName}</p><StatusBadge status={request.status} /></div><p className="mt-1 text-xs text-gray-500">{request.seats} seat{request.seats > 1 ? 's' : ''} · {money(requestTotal(ride, request))}</p>{request.ecoCreditApplied ? <p className="mt-1 text-xs font-medium text-emerald-700">{request.ecoCreditApplied.toFixed(2)} eco credits applied</p> : null}<div className="mt-2 flex gap-1">{prefs.map((item) => <span key={item.key} title={item.label} className="rounded bg-gray-100 px-1.5 py-1 text-xs text-gray-600"><EmojiIcon value={item.icon} size={12} /></span>)}</div></div></div><Button variant="ghost" className="mt-2 min-h-9 px-2 py-1 text-xs" aria-label={`View ${request.riderName}'s profile`} onClick={() => navigate(`/user/${request.riderId}`)}><Icon name="user" size={14} />View profile</Button>{request.status === 'pending' && <div className="mt-3 flex gap-2"><Button variant="danger" className="flex-1" onClick={() => respondRequest(ride.id, request.id, false)}>Decline</Button><Button className="flex-1" onClick={() => respondRequest(ride.id, request.id, true)}>Accept · {money(requestTotal(ride, request))}</Button></div>}{ride.status === 'completed' && ['accepted', 'boarded'].includes(request.status) && request.driverRating === undefined && <Button variant="secondary" full className="mt-3" onClick={() => openRating(request.id)}>Rate {request.riderName}</Button>}{request.driverRating !== undefined && <p className="mt-3 text-xs text-emerald-700">You rated this rider {request.driverRating}/5.</p>}</Card>
          })}</div>}
        </section>
      </div>

      {scannerOpen && <div className="app-modal fixed inset-0 z-50 flex items-end justify-center bg-ink-900/60 backdrop-blur-sm p-4"><div className="w-full max-w-md"><QRScanner onResult={verify} onClose={() => setScannerOpen(false)} /><div className="mt-3 rounded-xl bg-white p-3"><Field label="Manual code"><TextInput value={payload} onChange={(event) => setPayload(event.target.value)} placeholder="Paste boarding code" /></Field><Button full className="mt-2" onClick={() => verify(payload)} disabled={!payload.trim()}>Verify code</Button></div></div></div>}

      {cancelOpen && <Modal title="Cancel this ride?" onClose={() => setCancelOpen(false)}><p className="text-sm leading-relaxed text-gray-600">This will close the ride and refund every accepted rider. This action cannot be undone.</p><div className="mt-5 flex gap-2"><Button variant="ghost" full onClick={() => setCancelOpen(false)}>Keep ride</Button><Button variant="danger" full onClick={() => { const result = cancelRide(ride.id); if (result.ok) setCancelOpen(false) }}>Cancel ride</Button></div></Modal>}
      {rateOpen && selectedRequest && <Modal title={`Rate ${selectedRequest.riderName}`} onClose={() => setRateOpen(false)}><p className="text-center text-sm text-gray-500">How was your passenger?</p><div className="my-5"><RatingInput value={rating} onChange={setRating} /></div><Button full onClick={() => { const result = rateRide(ride.id, selectedRequest.id, rating); if (result.ok) setRateOpen(false) }}>Submit rating</Button></Modal>}
    </div>
  )
}

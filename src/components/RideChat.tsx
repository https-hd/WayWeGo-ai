import { useState, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import type { Ride } from '../types'
import { Badge, Button, Card, TextInput } from './UI'
import { Icon } from './Icon'

export function RideChat({ ride }: { ride: Ride }) {
  const user = useCurrentUser()
  const messages = useAppStore((state) => state.messages)
  const sendMessage = useAppStore((state) => state.sendMessage)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  if (!user) return null

  const isDriver = ride.driverId === user.id
  const isRider = ride.requests.some((request) => request.riderId === user.id && ['accepted', 'boarded'].includes(request.status))
  const hasAcceptedRider = ride.requests.some((request) => ['accepted', 'boarded'].includes(request.status))
  if ((!isDriver && !isRider) || !hasAcceptedRider || !['open', 'started'].includes(ride.status)) return null

  const rideMessages = messages
    .filter((message) => message.rideId === ride.id)
    .sort((a, b) => a.at - b.at)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = sendMessage(ride.id, text)
    if (result.ok) {
      setText('')
      setError('')
    } else setError(result.message)
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 font-bold text-gray-900"><Icon name="users" size={18} />Ride chat</h3><Badge tone="green">Group</Badge></div>
      <p className="mt-1 text-xs leading-relaxed text-gray-500">Messages are visible to the driver and accepted riders.</p>
      <div className="mt-3 max-h-64 space-y-3 overflow-y-auto pr-1" aria-live="polite">
        {rideMessages.length === 0 ? <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-500">No messages yet. Say hello to your carpool group.</p> : rideMessages.map((message) => {
          const own = message.senderId === user.id
          return <div key={message.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${own ? 'ml-auto bg-brand-600 text-white' : 'bg-gray-100 text-gray-800'}`}><p className={`text-[11px] font-semibold ${own ? 'text-brand-100' : 'text-gray-500'}`}>{own ? 'You' : message.senderName}</p><p className="mt-0.5 whitespace-pre-wrap break-words">{message.text}</p><p className={`mt-1 text-[10px] ${own ? 'text-brand-100' : 'text-gray-400'}`}>{new Date(message.at).toLocaleTimeString('en-AE', { hour: 'numeric', minute: '2-digit' })}</p></div>
        })}
      </div>
      <form onSubmit={submit} className="mt-3 flex gap-2"><TextInput value={text} onChange={(event) => { setText(event.target.value); setError('') }} placeholder="Message the ride…" aria-label="Ride message" maxLength={500} required /><Button type="submit" disabled={!text.trim()}>Send</Button></form>
      {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
    </Card>
  )
}

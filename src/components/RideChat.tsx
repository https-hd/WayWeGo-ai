import { useState, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import type { Ride } from '../types'
import { MESSAGE_REACTION_EMOJIS } from '../utils'
import { Badge, Button, Card, TextInput } from './UI'
import { Icon } from './Icon'
import { EmojiIcon } from './EmojiIcon'

export function RideChat({ ride }: { ride: Ride }) {
  const user = useCurrentUser()
  const messages = useAppStore((state) => state.messages)
  const sendMessage = useAppStore((state) => state.sendMessage)
  const toggleMessageReaction = useAppStore((state) => state.toggleMessageReaction)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  if (!user) return null

  const isDriver = ride.driverId === user.id
  const acceptedRequests = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
  const isRider = acceptedRequests.some((request) => request.riderId === user.id)
  if ((!isDriver && !isRider) || acceptedRequests.length === 0 || !['open', 'started'].includes(ride.status)) return null
  const chatAllowed = ride.prefs?.chatOk !== false && acceptedRequests.every((request) => request.prefs?.chatOk !== false)
  if (!chatAllowed) return <Card className="p-4"><h3 className="flex items-center gap-2 font-bold text-ink-900"><Icon name="users" size={18} />Ride chat</h3><p className="mt-2 text-sm text-gray-500">Chat is disabled because the ride or a participant opted out.</p></Card>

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
      <div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 font-bold text-ink-900"><Icon name="users" size={18} />Ride chat</h3><Badge tone="brand">Group</Badge></div>
      <p className="mt-1 text-xs leading-relaxed text-gray-500">Messages are visible to the driver and accepted riders.</p>
      <div className="mt-3 max-h-64 space-y-3 overflow-y-auto pr-1" aria-live="polite">
        {rideMessages.length === 0 ? <p className="rounded-2xl bg-brand-50 p-3 text-sm text-gray-500">No messages yet. Say hello to your carpool group.</p> : rideMessages.map((message) => {
          const own = message.senderId === user.id
          const reactions = message.reactions || []
          return (
            <div key={message.id} className={`max-w-[95%] rounded-2xl px-3 py-2 text-sm ${own ? 'ml-auto rounded-br-md bg-brand-800 text-white' : 'rounded-bl-md border border-[#e7ede6] bg-white text-ink-800'}`}>
              <p className={`text-[11px] font-semibold ${own ? 'text-brand-100' : 'text-gray-500'}`}>{own ? 'You' : message.senderName}</p>
              <p className="mt-0.5 whitespace-pre-wrap break-words">{message.text}</p>
              <p className={`mt-1 text-[10px] ${own ? 'text-brand-100' : 'text-gray-400'}`}>{new Date(message.at).toLocaleTimeString('en-AE', { hour: 'numeric', minute: '2-digit' })}</p>
              <div className="mt-2 flex flex-wrap gap-1" aria-label="Message reactions">
                {MESSAGE_REACTION_EMOJIS.map((emoji) => {
                  const reaction = reactions.find((item) => item.emoji === emoji)
                  const count = reaction?.userIds?.length || 0
                  const mine = reaction?.userIds?.includes(user.id) || false
                  return (
                    <button
                      key={emoji}
                      type="button"
                      aria-label={`React with ${emoji}`}
                      aria-pressed={mine}
                      onClick={() => {
                        const result = toggleMessageReaction(ride.id, message.id, emoji)
                        if (!result.ok) setError(result.message)
                      }}
                      className={`rounded-full px-1.5 py-0.5 text-xs transition ${mine ? own ? 'bg-white text-brand-700' : 'bg-brand-600 text-white' : own ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-white text-gray-500 hover:bg-gray-200'}`}
                    >
                      <EmojiIcon value={emoji} size={14} />{count > 0 && <span className="ml-0.5 text-[10px] font-bold">{count}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      <form onSubmit={submit} className="mt-3 flex items-center gap-2"><TextInput value={text} onChange={(event) => { setText(event.target.value); setError('') }} placeholder="Message the ride…" aria-label="Ride message" maxLength={500} required className="min-w-0 flex-1" /><Button type="submit" className="shrink-0 px-5" disabled={!text.trim()}>Send</Button></form>
      {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
    </Card>
  )
}

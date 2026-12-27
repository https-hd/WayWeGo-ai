import { useState, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import type { Ride, RideMessage } from '../types'
import { MESSAGE_REACTION_EMOJIS } from '../utils'
import { Avatar, Badge, Button, Card, Modal, TextInput } from './UI'
import { Icon } from './Icon'
import { EmojiIcon } from './EmojiIcon'

type Participant = { id: string; name: string }

function ChatMessage({ message, own, currentUserId, onReact }: { message: RideMessage; own: boolean; currentUserId: string; onReact: (messageId: string, emoji: string) => void }) {
  const reactions = message.reactions || []
  return (
    <div className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm ${own ? 'ml-auto rounded-br-md bg-brand-800 text-white' : 'rounded-bl-md border border-[#e7ede6] bg-white text-ink-800'}`}>
      <div className="flex items-center justify-between gap-2">
        <p className={`text-[11px] font-semibold ${own ? 'text-brand-100' : 'text-gray-500'}`}>{own ? 'You' : message.senderName}</p>
        <p className={`shrink-0 text-[10px] ${own ? 'text-brand-100' : 'text-gray-400'}`}>{new Date(message.at).toLocaleTimeString('en-AE', { hour: 'numeric', minute: '2-digit' })}</p>
      </div>
      <p className="mt-0.5 whitespace-pre-wrap break-words">{message.text}</p>
      <div className="mt-2 flex flex-wrap gap-1" aria-label="Message reactions">
        {MESSAGE_REACTION_EMOJIS.map((emoji) => {
          const reaction = reactions.find((item) => item.emoji === emoji)
          const count = reaction?.userIds?.length || 0
          const mine = reaction?.userIds?.includes(currentUserId) || false
          return (
            <button
              key={emoji}
              type="button"
              aria-label={`React with ${emoji}`}
              aria-pressed={mine}
              onClick={() => onReact(message.id, emoji)}
              className={`rounded-full px-1.5 py-0.5 text-xs transition ${mine ? own ? 'bg-white text-brand-700' : 'bg-brand-600 text-white' : own ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-white text-gray-500 hover:bg-gray-200'}`}
            >
              <EmojiIcon value={emoji} size={14} />{count > 0 && <span className="ml-0.5 text-[10px] font-bold">{count}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ChatComposer({ value, onChange, onSubmit, label, error, full = false }: { value: string; onChange: (value: string) => void; onSubmit: (event: FormEvent) => void; label: string; error?: string; full?: boolean }) {
  return (
    <div>
      {full && <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Quick replies">{['See you at pickup', 'I’m on my way', 'Thanks!'].map((reply) => <button key={reply} type="button" onClick={() => onChange(reply)} className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700 transition hover:bg-brand-100">{reply}</button>)}</div>}
      <form onSubmit={onSubmit} className="mt-3 flex items-center gap-2"><TextInput value={value} onChange={(event) => { onChange(event.target.value) }} placeholder={full ? 'Write to the group…' : 'Message the ride…'} aria-label={label} maxLength={500} required className="min-w-0 flex-1" /><Button type="submit" className="shrink-0 px-4" disabled={!value.trim()}>Send</Button></form>
      {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  )
}

export function RideChat({ ride }: { ride: Ride }) {
  const user = useCurrentUser()
  const messages = useAppStore((state) => state.messages)
  const sendMessage = useAppStore((state) => state.sendMessage)
  const toggleMessageReaction = useAppStore((state) => state.toggleMessageReaction)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  if (!user) return null

  const isDriver = ride.driverId === user.id
  const acceptedRequests = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
  const isRider = acceptedRequests.some((request) => request.riderId === user.id)
  if ((!isDriver && !isRider) || acceptedRequests.length === 0 || !['open', 'started'].includes(ride.status)) return null
  const chatAllowed = ride.prefs?.chatOk !== false && acceptedRequests.every((request) => request.prefs?.chatOk !== false)
  if (!chatAllowed) return <Card className="p-4"><h3 className="flex items-center gap-2 font-bold text-ink-900"><Icon name="message" size={18} />Ride chat</h3><p className="mt-2 text-sm text-gray-500">Chat is disabled because the ride or a participant opted out.</p></Card>

  const rideMessages = messages
    .filter((message) => message.rideId === ride.id)
    .sort((a, b) => a.at - b.at)
  const participants: Participant[] = [
    { id: ride.driverId, name: ride.driverName },
    ...acceptedRequests.map((request) => ({ id: request.riderId, name: request.riderName })),
  ]
  const otherNames = participants.filter((participant) => participant.id !== user.id).map((participant) => participant.name).join(', ')
  const previewMessages = rideMessages.slice(-2)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = sendMessage(ride.id, text)
    if (result.ok) {
      setText('')
      setError('')
    } else setError(result.message)
  }
  const react = (messageId: string, emoji: string) => {
    const result = toggleMessageReaction(ride.id, messageId, emoji)
    if (!result.ok) setError(result.message)
  }
  const renderMessages = (items: RideMessage[]) => items.map((message) => <ChatMessage key={message.id} message={message} own={message.senderId === user.id} currentUserId={user.id} onReact={react} />)
  const openChat = () => { setError(''); setChatOpen(true) }
  const closeChat = () => setChatOpen(false)
  const participantList = participants.map((participant) => participant.name).join(' · ')

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-bold text-ink-900"><Icon name="message" size={18} />Ride chat</h3>
        <div className="flex items-center gap-1"><Badge tone="brand">Group</Badge><button type="button" onClick={openChat} className="inline-flex min-h-9 items-center gap-1 rounded-xl px-2 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-50">Full chat <Icon name="forward" size={13} /></button></div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="flex shrink-0 -space-x-2">{participants.slice(0, 4).map((participant) => <Avatar key={participant.id} name={participant.name} userId={participant.id} size="sm" />)}</div>
        <p className="min-w-0 flex-1 truncate text-xs text-gray-500" title={participantList}>{participantList}</p>
      </div>
      {!chatOpen && <>
        <p className="mt-2 text-xs leading-relaxed text-gray-500">A shared conversation for the driver and accepted riders.</p>
        <div className="mt-3 max-h-56 space-y-3 overflow-y-auto pr-1" aria-live="polite" aria-label="Ride chat preview">
          {rideMessages.length === 0 ? <div className="rounded-2xl bg-brand-50 p-3 text-sm text-gray-500"><p>No messages yet. Say hello to {otherNames || 'your ride group'}.</p><button type="button" onClick={openChat} className="mt-2 font-semibold text-brand-700">Start a conversation</button></div> : renderMessages(previewMessages)}
        </div>
        <ChatComposer value={text} onChange={(value) => { setText(value); setError('') }} onSubmit={submit} label="Ride message" error={error} />
      </>}
      {chatOpen && (
        <Modal title="Group chat" onClose={closeChat}>
          <p className="text-xs text-gray-500">{ride.from.name} → {ride.to.name}</p>
          <p className="mt-1 text-[10px] text-gray-400">Local demo · messages are saved on this device</p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex shrink-0 -space-x-2">{participants.slice(0, 4).map((participant) => <Avatar key={participant.id} name={participant.name} userId={participant.id} size="sm" />)}</div>
            <div className="min-w-0"><p className="truncate text-xs font-semibold text-ink-800">{participantList}</p><p className="mt-0.5 text-[11px] text-gray-400">{participants.length} people in this ride</p></div>
          </div>
          <div className="mt-3 max-h-[42vh] min-h-40 space-y-3 overflow-y-auto rounded-2xl bg-[#f6f8f3] p-3" aria-live="polite" aria-label="Full group conversation">
            {rideMessages.length === 0 ? <div className="flex min-h-32 flex-col items-center justify-center text-center"><Icon name="message" size={25} className="text-brand-500" /><p className="mt-2 text-sm font-semibold text-ink-800">Start the conversation</p><p className="mt-1 text-xs leading-relaxed text-gray-500">Say hello to {otherNames || 'your ride group'} and coordinate the pickup.</p></div> : renderMessages(rideMessages)}
          </div>
          <ChatComposer value={text} onChange={(value) => { setText(value); setError('') }} onSubmit={submit} label="Group chat message" error={error} full />
        </Modal>
      )}
    </Card>
  )
}

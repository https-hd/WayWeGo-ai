import type { ReactNode } from 'react'
import type { Ride, RideVibe } from '../types'
import { VIBE_OPTIONS, formatDate, formatTime, money, preferenceLabels, preferencesWith, vibeForPreferences } from '../utils'
import { Avatar, Card, StatusBadge } from './UI'
import { Icon } from './Icon'
import { EmojiIcon } from './EmojiIcon'

export function RideCard({ ride, onClick, showDriver = true, footer, requestedVibe = 'any' }: { ride: Ride; onClick?: () => void; showDriver?: boolean; footer?: ReactNode; requestedVibe?: RideVibe }) {
  const ridePrefs = preferencesWith(ride.prefs || {})
  const activePreferences = preferenceLabels.filter((item) => item.key === 'noSmoking' ? ridePrefs.noSmoking : Boolean(ridePrefs[item.key])).slice(0, 4)
  const rideVibe = vibeForPreferences(ridePrefs)
  const vibeOption = VIBE_OPTIONS.find((option) => option.id === rideVibe)
  const isVibeMatch = requestedVibe !== 'any' && rideVibe === requestedVibe
  return (
    <Card className="overflow-hidden p-0 transition hover:border-brand-300">
      <button type="button" onClick={onClick} className="block w-full p-4 text-left transition hover:bg-brand-50/40" aria-label={`${ride.from.name} to ${ride.to.name}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold leading-snug text-ink-900">
              <span className="h-2 w-2 shrink-0 rounded-full bg-lime-400 ring-4 ring-lime-100" />
              <span className="min-w-0 break-words" title={ride.from.name}>{ride.from.name}</span>
              <Icon name="forward" size={14} className="shrink-0 text-brand-500" />
              <span className="min-w-0 break-words" title={ride.to.name}>{ride.to.name}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-gray-500"><Icon name="clock" size={13} />{formatDate(ride.date)} · {formatTime(ride.time)}</p>
          </div>
          <StatusBadge status={ride.status} />
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#f6f8f3] p-3">
          {showDriver && <Avatar name={ride.driverName} size="sm" userId={ride.driverId} />}
          <div className="min-w-0 flex-1">
            {showDriver && <p className="text-sm font-semibold leading-snug text-ink-800">{ride.driverName} <span className="font-normal text-gray-400">· ★ {ride.driverRating.toFixed(1)}</span></p>}
            <p className="text-xs leading-snug text-gray-500">{ride.car.make} {ride.car.model} · {ride.car.color}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-base font-bold text-brand-800">{money(ride.pricePerSeat)}</p>
            <p className="text-[10px] font-medium text-gray-500">{ride.seatsLeft} seat{ride.seatsLeft === 1 ? '' : 's'} left</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-lime-100 px-2.5 py-1 text-[10px] font-bold text-brand-800"><EmojiIcon value={vibeOption?.emoji || '✨'} size={12} /> {vibeOption?.label} vibe</span>
          {isVibeMatch && <span className="rounded-full bg-brand-800 px-2.5 py-1 text-[10px] font-bold text-white">Vibe match</span>}
          {activePreferences.map((item) => <span key={item.key} title={item.label} className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"><EmojiIcon value={item.icon} size={12} /></span>)}
          {ride.requests.filter((request) => request.status === 'pending').length > 0 && (
            <span className="ml-auto text-[11px] font-semibold text-amber-700">{ride.requests.filter((request) => request.status === 'pending').length} pending</span>
          )}
        </div>
      </button>
      {footer && <div className="border-t border-[#e7ede6] bg-[#f6f8f3] p-3">{footer}</div>}
    </Card>
  )
}

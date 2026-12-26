import type { ReactNode } from 'react'
import type { Ride } from '../types'
import { formatDate, formatTime, money, preferenceLabels } from '../utils'
import { Avatar, Card, StatusBadge } from './UI'
import { Icon } from './Icon'

export function RideCard({ ride, onClick, showDriver = true, footer }: { ride: Ride; onClick?: () => void; showDriver?: boolean; footer?: ReactNode }) {
  const activePreferences = preferenceLabels.filter((item) => item.key === 'noSmoking' ? ride.prefs.noSmoking : Boolean(ride.prefs[item.key])).slice(0, 4)
  return (
    <Card className="p-0 overflow-hidden">
      <button type="button" onClick={onClick} className="block w-full p-4 text-left transition hover:bg-gray-50" aria-label={`${ride.from.name} to ${ride.to.name}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <span className="truncate">{ride.from.name}</span>
              <Icon name="forward" size={14} className="shrink-0 text-brand-500" />
              <span className="truncate">{ride.to.name}</span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500"><Icon name="clock" size={13} />{formatDate(ride.date)} · {formatTime(ride.time)}</p>
          </div>
          <StatusBadge status={ride.status} />
        </div>
        <div className="mt-4 flex items-center gap-3">
          {showDriver && <Avatar name={ride.driverName} size="sm" />}
          <div className="min-w-0 flex-1">
            {showDriver && <p className="truncate text-sm font-medium text-gray-800">{ride.driverName} <span className="font-normal text-gray-400">· ★ {ride.driverRating.toFixed(1)}</span></p>}
            <p className="truncate text-xs text-gray-500">{ride.car.make} {ride.car.model} · {ride.car.color}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-brand-700">{money(ride.pricePerSeat)}</p>
            <p className="text-[11px] text-gray-500">{ride.seatsLeft} seat{ride.seatsLeft === 1 ? '' : 's'} left</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {activePreferences.map((item) => <span key={item.key} title={item.label} className="rounded-md bg-gray-100 px-1.5 py-1 text-xs text-gray-600">{item.icon}</span>)}
          {ride.requests.filter((request) => request.status === 'pending').length > 0 && (
            <span className="ml-auto text-[11px] font-medium text-amber-700">{ride.requests.filter((request) => request.status === 'pending').length} pending</span>
          )}
        </div>
      </button>
      {footer && <div className="border-t border-gray-100 bg-gray-50/60 p-3">{footer}</div>}
    </Card>
  )
}

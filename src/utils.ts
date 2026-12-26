import type { Place, Preferences, Ride, RideRequest, User, Wallet } from './types'

export const DEFAULT_PREFERENCES: Preferences = {
  music: false,
  noSmoking: true,
  petsAllowed: false,
  ac: true,
  chatOk: true,
  luggageSpace: false,
  gender: 'any',
}

export const PLACES: Place[] = [
  { id: 'p-al-nahda', name: 'Al Nahda 1', emirate: 'Dubai', ll: { lat: 25.234, lng: 55.317 } },
  { id: 'p-dic', name: 'Dubai Internet City', emirate: 'Dubai', ll: { lat: 25.096, lng: 55.178 } },
  { id: 'p-marina', name: 'Dubai Marina', emirate: 'Dubai', ll: { lat: 25.0805, lng: 55.1403 } },
  { id: 'p-jlt', name: 'JLT', emirate: 'Dubai', ll: { lat: 25.0655, lng: 55.154 } },
  { id: 'p-knowledge', name: 'Knowledge Village', emirate: 'Dubai', ll: { lat: 25.114, lng: 55.179 } },
  { id: 'p-al-qusais', name: 'Al Qusais 1', emirate: 'Sharjah', ll: { lat: 25.333, lng: 55.421 } },
  { id: 'p-majaz', name: 'Al Majaz', emirate: 'Sharjah', ll: { lat: 25.347, lng: 55.386 } },
  { id: 'p-uas', name: 'American University of Sharjah', emirate: 'Sharjah', ll: { lat: 25.302, lng: 55.417 } },
  { id: 'p-sharjah-city', name: 'Sharjah University City', emirate: 'Sharjah', ll: { lat: 25.365, lng: 55.393 } },
]

export const getPlace = (id: string): Place | undefined => PLACES.find((place) => place.id === id)

export const makeId = (prefix: string): string => {
  const random = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)
  return `${prefix}-${random}`
}

export const toISODate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const todayISO = (): string => toISODate(new Date())

export const addDays = (iso: string, days: number): string => {
  const date = new Date(`${iso}T12:00:00`)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export const formatDate = (iso: string): string => {
  const date = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toLocaleTimeString('en-AE', { hour: 'numeric', minute: '2-digit' })
}

export const money = (amount: number): string => `AED ${amount.toFixed(2)}`

export const initials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'W'

export const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(' ')

export const emptyWallet = (): Wallet => ({ balance: 0, cards: [], transactions: [] })

export const preferencesWith = (overrides: Partial<Preferences> = {}): Preferences => ({
  ...DEFAULT_PREFERENCES,
  ...overrides,
})

export const preferenceLabels: Array<{ key: keyof Preferences; label: string; icon: string }> = [
  { key: 'music', label: 'Music', icon: '♪' },
  { key: 'noSmoking', label: 'No smoking', icon: '⊘' },
  { key: 'petsAllowed', label: 'Pets', icon: '🐾' },
  { key: 'ac', label: 'A/C', icon: '❄' },
  { key: 'chatOk', label: 'Chat', icon: '◌' },
  { key: 'luggageSpace', label: 'Luggage', icon: '▣' },
]

export const preferenceSummary = (prefs: Preferences): string => {
  const labels = preferenceLabels
    .filter((item) => Boolean(prefs[item.key]))
    .map((item) => item.label)
  if (prefs.gender !== 'any') labels.push(`Prefer ${prefs.gender}`)
  return labels.join(' · ') || 'No preferences selected'
}

/** Haversine distance in kilometres; used only for demo sustainability estimates. */
export const distanceKm = (from: Place, to: Place): number => {
  const toRad = (value: number) => (value * Math.PI) / 180
  const earthRadius = 6371
  const dLat = toRad(to.ll.lat - from.ll.lat)
  const dLng = toRad(to.ll.lng - from.ll.lng)
  const lat1 = toRad(from.ll.lat)
  const lat2 = toRad(to.ll.lat)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export const rideDistance = (ride: Ride): number => {
  const from = getPlace(ride.from.id) || ride.from
  const to = getPlace(ride.to.id) || ride.to
  return distanceKm(from, to)
}

export const CO2_KG_PER_KM = 0.12
export const ECO_CREDIT_KG_RATE = 1

/** Transparent demo estimates, not claims about a real vehicle's emissions. */
export const estimatedCo2Saved = (ride: Ride): number =>
  Math.round(rideDistance(ride) * CO2_KG_PER_KM * 100) / 100

/** Demo rewards: one eco credit per estimated kilogram of CO₂ saved. */
export const estimatedEcoCredits = (ride: Ride): number =>
  Math.round(estimatedCo2Saved(ride) * ECO_CREDIT_KG_RATE * 100) / 100

export const requestTotal = (ride: Ride, request: RideRequest): number =>
  Math.round(ride.pricePerSeat * request.seats * 100) / 100

export const makeBoardingPayload = (rideId: string, riderId: string, token: string): string =>
  `waywego://board/${rideId}/${riderId}/${token}`

export const parseBoardingPayload = (raw: string): { rideId: string; riderId: string; token: string } | null => {
  const value = raw.trim()
  const match = value.match(/^waywego:\/\/board\/([^/]+)\/([^/]+)\/(.+)$/)
  if (!match) return null
  return { rideId: match[1], riderId: match[2], token: match[3] }
}

export const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const userName = (users: User[], id: string): string =>
  users.find((user) => user.id === id)?.name || 'WayWeGo member'

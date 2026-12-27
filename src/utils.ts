import type { Place, Preferences, Ride, RideRequest, RideVibe, User, Wallet } from './types'

export const DEFAULT_PREFERENCES: Preferences = {
  music: false,
  noSmoking: true,
  petsAllowed: false,
  ac: true,
  chatOk: true,
  luggageSpace: false,
  gender: 'any',
  eating: false,
  reading: false,
  sleeping: false,
  socializing: false,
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
  { id: 'p-abu-dhabi', name: 'Abu Dhabi City Centre', emirate: 'Abu Dhabi', ll: { lat: 24.4667, lng: 54.3667 } },
  { id: 'p-al-ain', name: 'Al Ain City Centre', emirate: 'Abu Dhabi', ll: { lat: 24.1302, lng: 55.8023 } },
  { id: 'p-ajman', name: 'Ajman City Centre', emirate: 'Ajman', ll: { lat: 25.4052, lng: 55.5136 } },
  { id: 'p-rak', name: 'Ras Al Khaimah City Centre', emirate: 'Ras Al Khaimah', ll: { lat: 25.7895, lng: 55.9432 } },
  { id: 'p-uaq', name: 'Umm Al Quwain City Centre', emirate: 'Umm Al Quwain', ll: { lat: 25.5947, lng: 55.5549 } },
  { id: 'p-fujairah', name: 'Fujairah City Centre', emirate: 'Fujairah', ll: { lat: 25.1288, lng: 56.3265 } },
]

export const getPlace = (id: string): Place | undefined => PLACES.find((place) => place.id === id)

export const VIBE_OPTIONS: Array<{ id: RideVibe; label: string; emoji: string; tagline: string }> = [
  { id: 'any', label: 'Any vibe', emoji: '✨', tagline: 'Surprise me' },
  { id: 'chill', label: 'Chill', emoji: '😌', tagline: 'Low-key energy' },
  { id: 'music', label: 'Music', emoji: '🎧', tagline: 'Playlists on' },
  { id: 'social', label: 'Social', emoji: '💬', tagline: 'Good chat energy' },
  { id: 'sleep', label: 'Sleep', emoji: '🌙', tagline: 'Do not disturb' },
]

export const parseRideVibe = (value: string | null): RideVibe => {
  const vibe = value?.toLowerCase()
  return VIBE_OPTIONS.some((option) => option.id === vibe) ? vibe as RideVibe : 'any'
}

/** Derive a ride's vibe from its existing comfort preferences. */
export const vibeForPreferences = (prefs: Preferences): RideVibe => {
  if (prefs?.sleeping) return 'sleep'
  if (prefs?.socializing) return 'social'
  if (prefs?.music) return 'music'
  return 'chill'
}

export const vibeMatchScore = (prefs: Preferences, requested: RideVibe): number => {
  if (requested === 'any') return 0
  if (vibeForPreferences(prefs) === requested) return 3
  if (requested === 'chill' && (prefs?.reading || prefs?.eating)) return 1
  if (requested === 'music' && prefs?.chatOk) return 1
  if (requested === 'social' && prefs?.chatOk) return 1
  if (requested === 'sleep' && prefs?.reading) return 1
  return 0
}

export const MESSAGE_REACTION_EMOJIS: readonly string[] = ['❤️', '😂', '🔥', '👏']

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

export const isValidISODate = (value: string): boolean => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00`)
  return !Number.isNaN(date.getTime()) && toISODate(date) === value
}

export const isValidTime = (value: string): boolean => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

/** Parse a query-string seat count without allowing NaN, fractions, or negatives. */
export const parseSeatCount = (value: string | null, fallback = 1): number => {
  if (typeof value !== 'string' || !value || !/^[1-9]\d*$/.test(value)) return fallback
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) ? parsed : fallback
}

/** Car years are optional for older profiles, but a supplied year must be plausible. */
export const isValidCarYear = (value: string): boolean => {
  if (typeof value !== 'string') return false
  const year = value.trim()
  if (!/^\d{4}$/.test(year)) return false
  const numericYear = Number(year)
  return numericYear >= 1900 && numericYear <= new Date().getFullYear() + 1
}

export const todayISO = (): string => toISODate(new Date())

export const addDays = (iso: string, days: number): string => {
  if (!isValidISODate(iso)) return iso
  const date = new Date(`${iso}T12:00:00`)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export const formatDate = (iso: string): string => {
  if (!isValidISODate(iso)) return iso
  const date = new Date(`${iso}T12:00:00`)
  return date.toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const formatTime = (time: string): string => {
  const match = typeof time === 'string' ? time.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/) : null
  if (!match) return time
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return time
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

export const preferencesWith = (overrides: Partial<Preferences> = {}): Preferences => {
  const source = overrides || {}
  return {
    music: source.music ?? DEFAULT_PREFERENCES.music,
    noSmoking: source.noSmoking ?? DEFAULT_PREFERENCES.noSmoking,
    petsAllowed: source.petsAllowed ?? DEFAULT_PREFERENCES.petsAllowed,
    ac: source.ac ?? DEFAULT_PREFERENCES.ac,
    chatOk: source.chatOk ?? DEFAULT_PREFERENCES.chatOk,
    luggageSpace: source.luggageSpace ?? DEFAULT_PREFERENCES.luggageSpace,
    gender: source.gender ?? DEFAULT_PREFERENCES.gender,
    eating: source.eating ?? DEFAULT_PREFERENCES.eating,
    reading: source.reading ?? DEFAULT_PREFERENCES.reading,
    sleeping: source.sleeping ?? DEFAULT_PREFERENCES.sleeping,
    socializing: source.socializing ?? DEFAULT_PREFERENCES.socializing,
  }
}

export const preferenceLabels: Array<{ key: keyof Preferences; label: string; icon: string }> = [
  { key: 'music', label: 'Music', icon: '♪' },
  { key: 'noSmoking', label: 'No smoking', icon: '⊘' },
  { key: 'petsAllowed', label: 'Pets', icon: '🐾' },
  { key: 'ac', label: 'A/C', icon: '❄' },
  { key: 'chatOk', label: 'Chat', icon: '◌' },
  { key: 'luggageSpace', label: 'Luggage', icon: '▣' },
  { key: 'eating', label: 'Eating', icon: '🍽' },
  { key: 'reading', label: 'Reading', icon: '▤' },
  { key: 'sleeping', label: 'Sleeping', icon: '☾' },
  { key: 'socializing', label: 'Socializing', icon: '◌' },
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

export const ECO_LEVELS = [
  { xp: 0, title: 'Eco Rookie', emoji: '🌱' },
  { xp: 100, title: 'Campus Cruiser', emoji: '🚲' },
  { xp: 250, title: 'Carbon Cruiser', emoji: '⚡' },
  { xp: 500, title: 'Green Legend', emoji: '🔥' },
  { xp: 1000, title: 'WayWeGo Icon', emoji: '👑' },
] as const

/** Eco XP rewards consistent carpooling and real estimated impact, not credit spending. */
export const ecoXp = (user: User): number => Math.max(0, Math.round(
  (user.co2Saved || 0) * 10 + ((user.tripsTaken || 0) + (user.tripsGiven || 0)) * 20,
))

export const getEcoRank = (user: User) => {
  const xp = ecoXp(user)
  let levelIndex = 0
  for (let index = 1; index < ECO_LEVELS.length; index += 1) {
    if (xp >= ECO_LEVELS[index].xp) levelIndex = index
  }
  const current = ECO_LEVELS[levelIndex]
  const next = ECO_LEVELS[levelIndex + 1]
  const progress = next
    ? Math.min(100, Math.max(0, Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100)))
    : 100
  return { ...current, level: levelIndex + 1, xp, nextXp: next?.xp ?? null, progress }
}

export const getEcoBadges = (user: User) => {
  const trips = (user.tripsTaken || 0) + (user.tripsGiven || 0)
  const co2 = user.co2Saved || 0
  return [
    { id: 'first-ride', label: 'First ride', emoji: '🚗', earned: trips >= 1 },
    { id: 'co2-starter', label: 'CO₂ starter', emoji: '🌱', earned: co2 >= 1 },
    { id: 'trip-setter', label: 'Trip setter', emoji: '⚡', earned: trips >= 10 },
    { id: 'green-legend', label: 'Green legend', emoji: '🔥', earned: co2 >= 10 },
  ]
}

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

export type Role = 'rider' | 'driver'
export type Emirate =
  | 'Dubai'
  | 'Sharjah'
  | 'Abu Dhabi'
  | 'Ajman'
  | 'Ras Al Khaimah'
  | 'Umm Al Quwain'
  | 'Fujairah'

export interface LatLng {
  lat: number
  lng: number
}

export interface Place {
  id: string
  name: string
  emirate: Emirate
  ll: LatLng
}

export type GenderPref = 'any' | 'male' | 'female'
export type RideVibe = 'any' | 'chill' | 'music' | 'social' | 'sleep'

/** Shared ride preferences used by both riders and drivers. */
export interface Preferences {
  music: boolean
  noSmoking: boolean
  petsAllowed: boolean
  ac: boolean
  chatOk: boolean
  luggageSpace: boolean
  gender: GenderPref
  /** Additional comfort preferences shown during registration. */
  eating?: boolean
  reading?: boolean
  sleeping?: boolean
  socializing?: boolean
}

export interface Car {
  make: string
  model: string
  color: string
  plate: string
  emirate: Emirate
  seats: number
  /** Optional fields captured from the registration-card scan. */
  plateCode?: string
  plateNumber?: string
  year?: string
}

export type DocumentType = 'drivingLicence' | 'carRegistration'
export type DocumentScanStatus = 'demo' | 'uploaded' | 'manual'

export interface DocumentScan {
  type: DocumentType
  status: DocumentScanStatus
  fileName?: string
  scannedAt?: number
}

export interface DriverDocuments {
  drivingLicence?: DocumentScan
  carRegistration?: DocumentScan
}

export interface PaymentCard {
  id: string
  brand: 'visa' | 'mastercard' | 'applepay' | 'googlepay'
  last4: string
  holder: string
  default: boolean
}

export type TxType = 'topup' | 'charge' | 'earn' | 'refund'

export interface Transaction {
  id: string
  type: TxType
  amount: number
  note: string
  at: number
}

export interface Wallet {
  balance: number
  cards: PaymentCard[]
  transactions: Transaction[]
}

export interface DriverProfile {
  car: Car
  driverPrefs: Preferences
  rating: number
  /** Number of ratings received as a driver; optional for older saved demo data. */
  ratingCount?: number
  verified: boolean
  documents?: DriverDocuments
}

export type EcoTransactionType = 'earn' | 'redeem' | 'restore'

export interface EcoTransaction {
  id: string
  type: EcoTransactionType
  amount: number
  note: string
  at: number
  rideId?: string
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  password: string
  university: string
  emirate: Emirate
  /** Optional local profile photo; null means the user removed it. */
  avatarUrl?: string | null
  roles: Role[]
  riderPrefs: Preferences
  driver?: DriverProfile
  wallet: Wallet
  co2Saved: number
  /** Separate demo rewards; 1 credit can offset AED 1 of a ride payment. */
  ecoCredits: number
  ecoTransactions: EcoTransaction[]
  tripsTaken: number
  tripsGiven: number
  rating: number
  /** Number of ratings received across rider and driver trips. */
  ratingCount?: number
  createdAt: number
}

export type RideStatus = 'open' | 'started' | 'completed' | 'cancelled'
export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'boarded' | 'cancelled'

export interface RideRequest {
  id: string
  riderId: string
  riderName: string
  seats: number
  prefs: Preferences
  status: RequestStatus
  createdAt: number
  qrToken: string
  /** @deprecated Use riderRating/driverRating; retained for saved demo data. */
  rated: boolean
  /** Whether the rider opted to apply eco credits when the driver accepts. */
  useEcoCredits?: boolean
  /** Credits actually redeemed when the request was accepted. */
  ecoCreditApplied?: number
  /** Ratings are stored separately so either participant can rate once. */
  riderRating?: number
  driverRating?: number
}

export interface Ride {
  id: string
  driverId: string
  driverName: string
  driverRating: number
  from: Place
  to: Place
  date: string // YYYY-MM-DD
  time: string // HH:mm
  seatsTotal: number
  seatsLeft: number
  pricePerSeat: number
  prefs: Preferences
  car: Car
  status: RideStatus
  /** Impact awarded when this ride was completed. */
  co2Saved?: number
  ecoCreditsAwarded?: number
  requests: RideRequest[]
  createdAt: number
}

export interface Toast {
  id: string
  kind: 'success' | 'error' | 'info'
  message: string
}

export interface MessageReaction {
  emoji: string
  userIds: string[]
}

export interface RideMessage {
  id: string
  rideId: string
  senderId: string
  senderName: string
  text: string
  at: number
  /** Optional reactions keep messages from older saves compatible. */
  reactions?: MessageReaction[]
}

/** What a rider submits when searching for / requesting a ride. */
export interface RideSearch {
  fromId: string
  toId: string
  date: string
  time: string
  seats: number
  prefs: Preferences
  vibe?: RideVibe
}

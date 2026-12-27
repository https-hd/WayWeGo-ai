import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSeedData } from './data'
import type {
  Car,
  PaymentCard,
  Place,
  Preferences,
  Ride,
  RideRequest,
  Role,
  Toast,
  User,
  DriverDocuments,
  RideMessage,
} from './types'
import {
  emptyWallet,
  estimatedCo2Saved,
  estimatedEcoCredits,
  isValidCarYear,
  isValidEmail,
  isValidISODate,
  isValidTime,
  makeId,
  MESSAGE_REACTION_EMOJIS,
  money,
  preferencesWith,
  requestTotal,
  todayISO,
} from './utils'

export interface ActionResult {
  ok: boolean
  message: string
}

export interface RegisterInput {
  name: string
  email: string
  phone: string
  password: string
  university: string
  emirate: User['emirate']
  roles: Role[]
  car?: Car
  riderPrefs?: Preferences
  driverPrefs?: Preferences
  documents?: DriverDocuments
}

export interface CreateRideInput {
  from: Place
  to: Place
  date: string
  time: string
  seatsTotal: number
  pricePerSeat: number
  prefs: Preferences
}

const round2 = (value: number): number => Math.round(value * 100) / 100

const nextRating = (current: number, count: number, value: number): number =>
  Math.round(((current * count + value) / (count + 1)) * 10) / 10

const isValidCar = (car?: Car, requireYear = false): car is Car => {
  if (!car) return false
  const validYear = car.year == null || (typeof car.year === 'string' && !car.year.trim())
    ? !requireYear
    : typeof car.year === 'string' && isValidCarYear(car.year)
  return Boolean(
    typeof car.make === 'string' && car.make.trim()
    && typeof car.model === 'string' && car.model.trim()
    && typeof car.color === 'string' && car.color.trim()
    && typeof car.plate === 'string' && car.plate.trim()
    && Number.isInteger(car.seats) && car.seats >= 1 && car.seats <= 8
    && validYear,
  )
}

const normalizeCar = (car: Car): Car => {
  const plate = car.plate.trim()
  const plateMatch = plate.match(/^([A-Za-z]+)\s*(\d+)$/)
  return {
    ...car,
    make: car.make.trim(),
    model: car.model.trim(),
    color: car.color.trim(),
    plate,
    plateCode: plateMatch ? plateMatch[1].toUpperCase() : car.plateCode?.trim(),
    plateNumber: plateMatch ? plateMatch[2] : car.plateNumber?.trim(),
    year: car.year?.trim() || undefined,
  }
}

/** Fill fields introduced after the first local demo save. */
const normalizeSavedUser = (user: User): User => {
  const wallet = user.wallet || emptyWallet()
  return {
    ...user,
    // Give the original demo profile its new portrait once, while respecting
    // an explicit removal (stored as null) on later reloads.
    avatarUrl: user.avatarUrl === undefined && user.id === 'user-jen'
      ? './images/waywego-profile-jen.jpg'
      : user.avatarUrl,
    riderPrefs: preferencesWith(user.riderPrefs || {}),
    driver: user.driver
      ? {
          ...user.driver,
          driverPrefs: preferencesWith(user.driver.driverPrefs || {}),
          rating: Number.isFinite(user.driver.rating) ? user.driver.rating : 5,
          ratingCount: typeof user.driver.ratingCount === 'number' && Number.isFinite(user.driver.ratingCount) && user.driver.ratingCount >= 0
            ? user.driver.ratingCount
            : undefined,
        }
      : undefined,
    wallet: {
      ...wallet,
      balance: Number.isFinite(wallet.balance) ? wallet.balance : 0,
      cards: Array.isArray(wallet.cards) ? wallet.cards : [],
      transactions: Array.isArray(wallet.transactions) ? wallet.transactions : [],
    },
    ecoCredits: user.ecoCredits ?? 0,
    ecoTransactions: Array.isArray(user.ecoTransactions) ? user.ecoTransactions : [],
    co2Saved: user.co2Saved ?? 0,
    tripsTaken: user.tripsTaken ?? 0,
    tripsGiven: user.tripsGiven ?? 0,
    rating: Number.isFinite(user.rating) ? user.rating : 5,
    ratingCount: typeof user.ratingCount === 'number' && Number.isFinite(user.ratingCount) && user.ratingCount >= 0
      ? user.ratingCount
      : undefined,
  }
}

const normalizeSavedRide = (ride: Ride, users: User[]): Ride => {
  const driver = users.find((user) => user.id === ride.driverId)
  return {
    ...ride,
    driverRating: Number.isFinite(ride.driverRating) ? ride.driverRating : driver?.rating || 0,
    prefs: preferencesWith(ride.prefs || {}),
    requests: (Array.isArray(ride.requests) ? ride.requests : []).map((request) => ({
      ...request,
      prefs: preferencesWith(request.prefs || {}),
      rated: request.rated ?? (request.riderRating !== undefined),
    })),
  }
}

/** Reverse both parts of a ride payment when an accepted request is cancelled. */
const refundRideRequest = (user: User, ride: Ride, request: RideRequest, reason: 'request' | 'ride'): User => {
  const appliedCredits = request.status === 'accepted' ? request.ecoCreditApplied || 0 : 0
  const refund = request.status === 'accepted' ? round2(Math.max(0, requestTotal(ride, request) - appliedCredits)) : 0
  const now = Date.now()
  const walletTransactions = refund > 0
    ? [{
        id: makeId('tx'),
        type: 'refund' as const,
        amount: refund,
        note: `Refund for cancelled ${reason}: ${ride.from.name} → ${ride.to.name}`,
        at: now,
      }, ...user.wallet.transactions]
    : user.wallet.transactions
  const ecoTransactions = appliedCredits > 0
    ? [{
        id: makeId('eco'),
        type: 'restore' as const,
        amount: appliedCredits,
        note: `Eco credits restored for cancelled ${reason}: ${ride.from.name} → ${ride.to.name}`,
        at: now,
        rideId: ride.id,
      }, ...(user.ecoTransactions || [])]
    : user.ecoTransactions || []
  return {
    ...user,
    wallet: {
      ...user.wallet,
      balance: round2(user.wallet.balance + refund),
      transactions: walletTransactions,
    },
    ecoCredits: round2((user.ecoCredits || 0) + appliedCredits),
    ecoTransactions,
  }
}

export interface AppState {
  users: User[]
  rides: Ride[]
  messages: RideMessage[]
  currentUserId: string | null
  toasts: Toast[]
  notify: (kind: Toast['kind'], message: string) => void
  removeToast: (id: string) => void
  login: (email: string, password: string) => ActionResult
  loginDemo: () => ActionResult
  register: (input: RegisterInput) => ActionResult
  logout: () => void
  resetDemo: () => void
  updateProfile: (patch: Partial<Pick<User, 'name' | 'phone' | 'university' | 'emirate' | 'avatarUrl'>>) => ActionResult
  savePreferences: (role: Role, prefs: Preferences) => ActionResult
  saveCar: (car: Car) => ActionResult
  addCard: (card: { brand: PaymentCard['brand']; last4: string; holder: string; setDefault?: boolean }) => ActionResult
  setDefaultCard: (cardId: string) => ActionResult
  topUp: (amount: number, method: string) => ActionResult
  createRide: (input: CreateRideInput) => ActionResult
  sendRequest: (rideId: string, seats?: number, prefs?: Preferences, useEcoCredits?: boolean) => ActionResult
  respondRequest: (rideId: string, requestId: string, accept: boolean) => ActionResult
  cancelRequest: (rideId: string, requestId: string) => ActionResult
  startRide: (rideId: string) => ActionResult
  verifyBoarding: (rideId: string, riderId: string, token: string) => ActionResult
  completeRide: (rideId: string) => ActionResult
  cancelRide: (rideId: string) => ActionResult
  sendMessage: (rideId: string, text: string) => ActionResult
  toggleMessageReaction: (rideId: string, messageId: string, emoji: string) => ActionResult
  rateRide: (rideId: string, requestId: string | undefined, rating: number) => ActionResult
}

const seed = createSeedData()

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const succeed = (message: string): ActionResult => {
        get().notify('success', message)
        return { ok: true, message }
      }
      const fail = (message: string): ActionResult => {
        get().notify('error', message)
        return { ok: false, message }
      }
      const currentUser = (): User | undefined =>
        get().users.find((user) => user.id === get().currentUserId)

      return {
        users: seed.users,
        rides: seed.rides,
        messages: [],
        currentUserId: 'user-jen',
        toasts: [],

        notify: (kind, message) =>
          set((state) => ({
            toasts: [...state.toasts, { id: makeId('toast'), kind, message }],
          })),
        removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

        login: (email, password) => {
          const user = get().users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase())
          if (!user || user.password !== password) return fail('Email or password is incorrect.')
          set({ currentUserId: user.id })
          return succeed(`Welcome back, ${user.name.split(' ')[0]}.`)
        },

        loginDemo: () => {
          const user = get().users.find((item) => item.id === 'user-jen')
          if (!user) return fail('The demo account is not available. Reset the demo data to restore it.')
          set({ currentUserId: user.id })
          return succeed('Demo account loaded.')
        },

        register: (input) => {
          const email = input.email.trim().toLowerCase()
          if (input.name.trim().length < 2) return fail('Please enter your full name.')
          if (!isValidEmail(email)) return fail('Please enter a valid email address.')
          if (input.password.length < 6) return fail('Password must be at least 6 characters.')
          if (input.phone.trim().length < 7) return fail('Please enter a valid phone number.')
          if (!input.university.trim()) return fail('Please enter your university.')
          if (input.roles.length === 0) return fail('Choose rider, driver, or both.')
          if (input.roles.includes('driver') && !isValidCar(input.car, true)) return fail('Complete car details, including a valid car year, are required to register as a driver.')
          if (!input.roles.includes('driver') && input.car) return fail('Only drivers can have a car profile.')
          if (get().users.some((user) => user.email.toLowerCase() === email)) {
            return fail('An account with this email already exists.')
          }
          const id = makeId('user')
          const user: User = {
            id,
            name: input.name.trim(),
            email,
            phone: input.phone.trim(),
            password: input.password,
            university: input.university.trim(),
            emirate: input.emirate,
            roles: input.roles,
            riderPrefs: preferencesWith(input.riderPrefs),
            driver: input.roles.includes('driver')
              ? {
                  car: normalizeCar(input.car!),
                  driverPrefs: preferencesWith(input.driverPrefs),
                  rating: 5,
                  verified: false,
                  documents: input.documents,
                }
              : undefined,
            wallet: emptyWallet(),
            co2Saved: 0,
            ecoCredits: 0,
            ecoTransactions: [],
            tripsTaken: 0,
            tripsGiven: 0,
            rating: 5,
            createdAt: Date.now(),
          }
          set((state) => ({ users: [...state.users, user], currentUserId: id }))
          return succeed(`Account created. Welcome to WayWeGo, ${user.name.split(' ')[0]}!`)
        },

        logout: () => set({ currentUserId: null }),

        resetDemo: () => {
          const fresh = createSeedData()
          set({ users: fresh.users, rides: fresh.rides, messages: [], currentUserId: 'user-jen', toasts: [] })
        },

        updateProfile: (patch) => {
          const user = currentUser()
          if (!user) return fail('Please log in again.')
          if (patch.name !== undefined && patch.name.trim().length < 2) return fail('Please enter your full name.')
          if (patch.phone !== undefined && patch.phone.trim().length < 7) return fail('Please enter a valid phone number.')
          if (patch.university !== undefined && !patch.university.trim()) return fail('University cannot be empty.')
          set((state) => ({
            users: state.users.map((item) => (item.id === user.id ? { ...item, ...patch } : item)),
          }))
          return succeed('Profile updated.')
        },

        savePreferences: (role, prefs) => {
          const user = currentUser()
          if (!user) return fail('Please log in again.')
          if (role === 'driver' && !user.driver) return fail('Add your car details before saving driver preferences.')
          const normalizedPrefs = preferencesWith(prefs)
          set((state) => ({
            users: state.users.map((item) => {
              if (item.id !== user.id) return item
              if (role === 'rider') return { ...item, riderPrefs: normalizedPrefs }
              return { ...item, driver: item.driver ? { ...item.driver, driverPrefs: normalizedPrefs } : item.driver }
            }),
          }))
          return succeed(`${role === 'rider' ? 'Rider' : 'Driver'} preferences saved.`)
        },

        saveCar: (car) => {
          const user = currentUser()
          if (!user) return fail('Please log in again.')
          if (!car) return fail('Complete all car details.')
          if (typeof car.make !== 'string' || !car.make.trim() || typeof car.model !== 'string' || !car.model.trim() || typeof car.plate !== 'string' || !car.plate.trim() || typeof car.color !== 'string' || !car.color.trim()) {
            return fail('Complete all car details.')
          }
          if (!Number.isInteger(car.seats) || car.seats < 1 || car.seats > 8) return fail('Seats must be between 1 and 8.')
          if (car.year != null && (typeof car.year !== 'string' || (car.year.trim().length > 0 && !isValidCarYear(car.year)))) return fail('Enter a valid car year.')
          set((state) => ({
            users: state.users.map((item) =>
              item.id === user.id
                ? {
                    ...item,
                    roles: item.roles.includes('driver') ? item.roles : [...item.roles, 'driver'],
                    driver: {
                      car: normalizeCar(car),
                      driverPrefs: preferencesWith(item.driver?.driverPrefs || item.riderPrefs),
                      rating: item.driver?.rating || 5,
                      verified: item.driver?.verified || false,
                      documents: item.driver?.documents,
                    },
                  }
                : item,
            ),
          }))
          return succeed('Car details saved.')
        },

        addCard: (card) => {
          const user = currentUser()
          if (!user) return fail('Please log in again.')
          if (!card.holder.trim()) return fail('Enter the cardholder name.')
          if ((card.brand === 'visa' || card.brand === 'mastercard') && !/^\d{4}$/.test(card.last4)) {
            return fail('Enter the last 4 digits of the card.')
          }
          const shouldDefault = card.setDefault || user.wallet.cards.length === 0
          const newCard: PaymentCard = {
            id: makeId('card'),
            brand: card.brand,
            last4: card.last4,
            holder: card.holder.trim(),
            default: shouldDefault,
          }
          set((state) => ({
            users: state.users.map((item) =>
              item.id === user.id
                ? {
                    ...item,
                    wallet: {
                      ...item.wallet,
                      cards: [
                        ...item.wallet.cards.map((existing) => shouldDefault ? { ...existing, default: false } : existing),
                        newCard,
                      ],
                    },
                  }
                : item,
            ),
          }))
          return succeed('Payment method added.')
        },

        setDefaultCard: (cardId) => {
          const user = currentUser()
          if (!user || !user.wallet.cards.some((card) => card.id === cardId)) return fail('Payment method not found.')
          set((state) => ({
            users: state.users.map((item) =>
              item.id === user.id
                ? {
                    ...item,
                    wallet: {
                      ...item.wallet,
                      cards: item.wallet.cards.map((card) => ({ ...card, default: card.id === cardId })),
                    },
                  }
                : item,
            ),
          }))
          return succeed('Default payment method updated.')
        },

        topUp: (amount, method) => {
          const user = currentUser()
          if (!user) return fail('Please log in again.')
          if (!Number.isFinite(amount) || amount <= 0) return fail('Enter an amount greater than zero.')
          if (amount > 5000) return fail('The maximum demo top-up is AED 5,000.')
          const digitalWallet = method === 'applepay' || method === 'googlepay'
          const card = user.wallet.cards.find(
            (item) => item.id === method || (digitalWallet && item.brand === method),
          )
          if (!card && !digitalWallet) return fail('Choose a valid payment method.')
          const label = card
            ? card.brand === 'applepay' || card.brand === 'googlepay'
              ? brandName(card.brand)
              : `${brandName(card.brand)} •••• ${card.last4}`
            : brandName(method as 'applepay' | 'googlepay')
          const transaction = {
            id: makeId('tx'),
            type: 'topup' as const,
            amount,
            note: `Top-up via ${label}`,
            at: Date.now(),
          }
          set((state) => ({
            users: state.users.map((item) =>
              item.id === user.id
                ? {
                    ...item,
                    wallet: {
                      ...item.wallet,
                      balance: Math.round((item.wallet.balance + amount) * 100) / 100,
                      transactions: [transaction, ...item.wallet.transactions],
                    },
                  }
                : item,
            ),
          }))
          return succeed(`${money(amount)} added to your wallet.`)
        },

        createRide: (input) => {
          const user = currentUser()
          if (!user) return fail('Please log in again.')
          if (!user.roles.includes('driver') || !user.driver) return fail('Add your car details before posting a ride.')
          if (!input.from?.id || !input.to?.id || input.from.id === input.to.id) return fail('Pickup and destination must be different.')
          if (!input.date || !input.time) return fail('Choose a date and departure time.')
          if (!isValidISODate(input.date) || !isValidTime(input.time)) return fail('Choose a valid date and departure time.')
          if (input.date < todayISO()) return fail('Departure date cannot be in the past.')
          if (!Number.isInteger(input.seatsTotal) || input.seatsTotal < 1 || input.seatsTotal > user.driver.car.seats) {
            return fail(`Your car has ${user.driver.car.seats} seats.`)
          }
          if (!Number.isFinite(input.pricePerSeat) || input.pricePerSeat < 0) return fail('Enter a valid price per seat.')
          const ride: Ride = {
            id: makeId('ride'),
            driverId: user.id,
            driverName: user.name,
            driverRating: user.driver.rating,
            from: input.from,
            to: input.to,
            date: input.date,
            time: input.time,
            seatsTotal: input.seatsTotal,
            seatsLeft: input.seatsTotal,
            pricePerSeat: Math.round(input.pricePerSeat * 100) / 100,
            prefs: preferencesWith(input.prefs),
            car: user.driver.car,
            status: 'open',
            requests: [],
            createdAt: Date.now(),
          }
          set((state) => ({ rides: [ride, ...state.rides] }))
          return succeed('Ride posted. Riders can now request a seat.')
        },

        sendRequest: (rideId, seats, prefs, useEcoCredits = false) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          if (!user || !ride) return fail('Ride not found.')
          if (!user.roles.includes('rider')) return fail('Switch to rider mode to request a ride.')
          if (ride.driverId === user.id) return fail('You cannot request your own ride.')
          if (ride.status !== 'open') return fail('This ride is not accepting requests.')
          const requestedSeats = seats ?? 1
          if (!Number.isInteger(requestedSeats) || requestedSeats < 1 || requestedSeats > ride.seatsLeft) {
            return fail(`This ride has ${ride.seatsLeft} seat(s) available.`)
          }
          if (ride.requests.some((request) => request.riderId === user.id && ['pending', 'accepted', 'boarded'].includes(request.status))) {
            return fail('You already have an active request for this ride.')
          }
          const newRequest: RideRequest = {
            id: makeId('request'),
            riderId: user.id,
            riderName: user.name,
            seats: requestedSeats,
            prefs: preferencesWith(prefs || user.riderPrefs),
            status: 'pending',
            createdAt: Date.now(),
            qrToken: makeId('qr'),
            rated: false,
            useEcoCredits: Boolean(useEcoCredits && (user.ecoCredits || 0) > 0),
            ecoCreditApplied: 0,
          }
          set((state) => ({
            rides: state.rides.map((item) =>
              item.id === rideId ? { ...item, requests: [...item.requests, newRequest] } : item,
            ),
          }))
          return succeed('Request sent. The driver will review it.')
        },

        respondRequest: (rideId, requestId, accept) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          const request = ride?.requests.find((item) => item.id === requestId)
          if (!user || !ride || !request) return fail('Request not found.')
          if (ride.driverId !== user.id) return fail('Only the driver can review this request.')
          if (ride.status !== 'open' || request.status !== 'pending') return fail('This request can no longer be changed.')
          if (!accept) {
            set((state) => ({
              rides: state.rides.map((item) =>
                item.id === rideId
                  ? {
                      ...item,
                      requests: item.requests.map((entry) =>
                        entry.id === requestId ? { ...entry, status: 'declined' as const } : entry,
                      ),
                    }
                  : item,
              ),
            }))
            return succeed('Request declined.')
          }
          const rider = get().users.find((item) => item.id === request.riderId)
          if (!rider) return fail('Rider account not found.')
          const total = requestTotal(ride, request)
          if (ride.seatsLeft < request.seats) return fail('There are not enough seats left for this request.')
          const ecoCreditApplied = request.useEcoCredits ? round2(Math.min(rider.ecoCredits || 0, total)) : 0
          const walletCharge = round2(Math.max(0, total - ecoCreditApplied))
          if (rider.wallet.balance < walletCharge) {
            return fail(`${rider.name} needs ${money(walletCharge)} in their wallet${ecoCreditApplied > 0 ? ` after ${ecoCreditApplied.toFixed(2)} eco credits` : ''}. Ask them to top up before accepting.`)
          }
          const charge = walletCharge > 0 ? {
            id: makeId('tx'),
            type: 'charge' as const,
            amount: walletCharge,
            note: `Ride: ${ride.from.name} → ${ride.to.name}`,
            at: Date.now(),
          } : null
          const ecoTransaction = ecoCreditApplied > 0 ? {
            id: makeId('eco'),
            type: 'redeem' as const,
            amount: ecoCreditApplied,
            note: `Eco credits for ride: ${ride.from.name} → ${ride.to.name}`,
            at: Date.now(),
            rideId: ride.id,
          } : null
          set((state) => ({
            users: state.users.map((item) =>
              item.id === rider.id
                ? {
                    ...item,
                    wallet: {
                      ...item.wallet,
                      balance: round2(item.wallet.balance - walletCharge),
                      transactions: charge ? [charge, ...item.wallet.transactions] : item.wallet.transactions,
                    },
                    ecoCredits: round2((item.ecoCredits || 0) - ecoCreditApplied),
                    ecoTransactions: ecoTransaction ? [ecoTransaction, ...(item.ecoTransactions || [])] : item.ecoTransactions || [],
                  }
                : item,
            ),
            rides: state.rides.map((item) =>
              item.id === rideId
                ? {
                    ...item,
                    seatsLeft: item.seatsLeft - request.seats,
                    requests: item.requests.map((entry) =>
                      entry.id === requestId ? { ...entry, status: 'accepted' as const, ecoCreditApplied } : entry,
                    ),
                  }
                : item,
            ),
          }))
          const paymentMessage = walletCharge > 0 ? `${money(walletCharge)} charged to their wallet` : 'No wallet payment required'
          return succeed(`${rider.name}'s request accepted. ${paymentMessage}${ecoCreditApplied > 0 ? `; ${ecoCreditApplied.toFixed(2)} eco credits applied` : ''}.`)
        },

        cancelRequest: (rideId, requestId) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          const request = ride?.requests.find((item) => item.id === requestId)
          if (!user || !ride || !request) return fail('Request not found.')
          if (request.riderId !== user.id) return fail('You can only cancel your own request.')
          if (!['pending', 'accepted'].includes(request.status)) return fail('This request is already closed.')
          if (ride.status !== 'open') return fail('This ride has already started; contact the driver for help.')
          const accepted = request.status === 'accepted'
          const refund = accepted ? round2(Math.max(0, requestTotal(ride, request) - (request.ecoCreditApplied || 0))) : 0
          const restoredCredits = accepted ? request.ecoCreditApplied || 0 : 0
          set((state) => ({
            users: accepted
              ? state.users.map((item) => item.id === user.id ? refundRideRequest(item, ride, request, 'request') : item)
              : state.users,
            rides: state.rides.map((item) =>
              item.id === rideId
                ? {
                    ...item,
                    seatsLeft: accepted ? Math.min(item.seatsTotal, item.seatsLeft + request.seats) : item.seatsLeft,
                    requests: item.requests.map((entry) =>
                      entry.id === requestId ? { ...entry, status: 'cancelled' as const } : entry,
                    ),
                  }
                : item,
            ),
          }))
          return succeed(accepted
            ? `Request cancelled${refund > 0 ? `; ${money(refund)} refunded` : ''}${restoredCredits > 0 ? `; ${restoredCredits.toFixed(2)} eco credits restored` : ''}.`
            : 'Request cancelled.')
        },

        startRide: (rideId) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          if (!user || !ride) return fail('Ride not found.')
          if (ride.driverId !== user.id) return fail('Only the driver can start this ride.')
          if (ride.status !== 'open') return fail('This ride has already started or been closed.')
          if (!ride.requests.some((request) => request.status === 'accepted')) return fail('Accept at least one rider before starting the ride.')
          const pendingCount = ride.requests.filter((request) => request.status === 'pending').length
          set((state) => ({
            rides: state.rides.map((item) => item.id === rideId ? {
              ...item,
              status: 'started' as const,
              requests: item.requests.map((request) => request.status === 'pending' ? { ...request, status: 'declined' as const } : request),
            } : item),
          }))
          return succeed(`Ride started. Ask riders to show their QR code.${pendingCount ? ` ${pendingCount} remaining pending request(s) declined.` : ''}`)
        },

        verifyBoarding: (rideId, riderId, token) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          const request = ride?.requests.find((item) => item.riderId === riderId && ['accepted', 'boarded'].includes(item.status))
            || ride?.requests.find((item) => item.riderId === riderId)
          if (!user || !ride || !request) return fail('No matching rider request was found.')
          if (ride.driverId !== user.id) return fail('Only the driver can verify boarding.')
          if (ride.status !== 'started') return fail('Start the ride before verifying riders.')
          if (request.status === 'boarded') return succeed(`${request.riderName} is already verified.`)
          if (request.status !== 'accepted') return fail('This rider does not have an accepted request.')
          if (request.qrToken !== token.trim()) return fail('QR code does not match this rider.')
          set((state) => ({
            rides: state.rides.map((item) =>
              item.id === rideId
                ? {
                    ...item,
                    requests: item.requests.map((entry) =>
                      entry.id === request.id ? { ...entry, status: 'boarded' as const } : entry,
                    ),
                  }
                : item,
            ),
          }))
          return succeed(`${request.riderName} verified and boarded.`)
        },

        completeRide: (rideId) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          if (!user || !ride) return fail('Ride not found.')
          if (ride.driverId !== user.id) return fail('Only the driver can complete this ride.')
          if (ride.status !== 'started') return fail('Only a started ride can be completed.')
          const participants = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
          if (participants.length === 0) return fail('There are no riders on this ride.')
          const notBoarded = participants.filter((request) => request.status !== 'boarded')
          if (notBoarded.length > 0) return fail(`Verify ${notBoarded.map((request) => request.riderName).join(', ')} before completing the ride.`)
          const co2 = estimatedCo2Saved(ride)
          const credits = estimatedEcoCredits(ride)
          const riderIds = new Set(participants.map((request) => request.riderId))
          set((state) => ({
            users: state.users.map((item) => {
              const isRider = riderIds.has(item.id)
              const isDriver = item.id === ride.driverId
              if (!isRider && !isDriver) return item
              const ecoTransaction = {
                id: makeId('eco'),
                type: 'earn' as const,
                amount: credits,
                note: `Carpool impact: ${ride.from.name} → ${ride.to.name}`,
                at: Date.now(),
                rideId: ride.id,
              }
              return {
                ...item,
                co2Saved: round2((item.co2Saved || 0) + co2),
                ecoCredits: round2((item.ecoCredits || 0) + credits),
                ecoTransactions: [ecoTransaction, ...(item.ecoTransactions || [])],
                tripsTaken: item.tripsTaken + (isRider ? 1 : 0),
                tripsGiven: item.tripsGiven + (isDriver ? 1 : 0),
              }
            }),
            rides: state.rides.map((item) => item.id === rideId
              ? { ...item, status: 'completed' as const, co2Saved: co2, ecoCreditsAwarded: credits }
              : item),
          }))
          return succeed(`Ride completed. Each participant earned ${co2.toFixed(2)} kg CO₂ and ${credits.toFixed(2)} eco credits.`)
        },

        cancelRide: (rideId) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          if (!user || !ride) return fail('Ride not found.')
          if (ride.driverId !== user.id) return fail('Only the driver can cancel this ride.')
          if (ride.status !== 'open') return fail('A started ride cannot be cancelled here.')
          const accepted = ride.requests.filter((request) => request.status === 'accepted')
          set((state) => {
            let users = state.users
            for (const request of accepted) {
              users = users.map((item) =>
                item.id === request.riderId ? refundRideRequest(item, ride, request, 'ride') : item,
              )
            }
            return {
              users,
              rides: state.rides.map((item) =>
                item.id === rideId
                  ? {
                      ...item,
                      status: 'cancelled' as const,
                      seatsLeft: 0,
                      requests: item.requests.map((request) =>
                        ['pending', 'accepted'].includes(request.status) ? { ...request, status: 'cancelled' as const } : request,
                      ),
                    }
                  : item,
              ),
            }
          })
          return succeed(accepted.length ? 'Ride cancelled. Accepted rider payments and eco credits refunded.' : 'Ride cancelled.')
        },

        sendMessage: (rideId, text) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          if (!user || !ride) return fail('Ride not found.')
          if (!['open', 'started'].includes(ride.status)) return fail('Chat is available for upcoming or active rides.')
          const acceptedRequests = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
          if (acceptedRequests.length === 0) return fail('Chat becomes available after a rider is accepted.')
          const isDriver = ride.driverId === user.id
          const isRider = acceptedRequests.some((request) => request.riderId === user.id)
          if (!isDriver && !isRider) return fail('You can chat only after your request is accepted.')
          // This is a shared ride channel, so one participant opt-out closes it for everyone.
          const chatAllowed = ride.prefs?.chatOk !== false && acceptedRequests.every((request) => request.prefs?.chatOk !== false)
          if (!chatAllowed) return fail('Chat is disabled by ride or participant preferences.')
          const messageText = text.trim()
          if (!messageText) return fail('Write a message before sending.')
          if (messageText.length > 500) return fail('Messages must be 500 characters or fewer.')
          const message: RideMessage = {
            id: makeId('message'),
            rideId: ride.id,
            senderId: user.id,
            senderName: user.name,
            text: messageText,
            at: Date.now(),
          }
          set((state) => ({ messages: [...state.messages, message] }))
          return { ok: true, message: 'Message sent.' }
        },

        toggleMessageReaction: (rideId, messageId, emoji) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          const message = get().messages.find((item) => item.id === messageId && item.rideId === rideId)
          if (!user || !ride || !message) return fail('Message not found.')
          if (!MESSAGE_REACTION_EMOJIS.includes(emoji)) return fail('Choose a valid reaction.')
          if (!['open', 'started'].includes(ride.status)) return fail('Reactions are available for upcoming or active rides.')
          const acceptedRequests = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
          const isDriver = ride.driverId === user.id
          const isRider = acceptedRequests.some((request) => request.riderId === user.id)
          if (acceptedRequests.length === 0 || (!isDriver && !isRider)) {
            return fail('You can react only in an active ride chat.')
          }
          if (ride.prefs?.chatOk === false || acceptedRequests.some((request) => request.prefs?.chatOk === false)) {
            return fail('Chat is disabled by ride or participant preferences.')
          }
          set((state) => ({
            messages: state.messages.map((item) => {
              if (item.id !== message.id || item.rideId !== rideId) return item
              const reactions = [...(item.reactions || [])]
              const existingIndex = reactions.findIndex((reaction) => reaction.emoji === emoji)
              if (existingIndex === -1) {
                return { ...item, reactions: [...reactions, { emoji, userIds: [user.id] }] }
              }
              const existingUserIds = Array.isArray(reactions[existingIndex].userIds) ? reactions[existingIndex].userIds : []
              const userIds = existingUserIds.includes(user.id)
                ? existingUserIds.filter((id) => id !== user.id)
                : [...existingUserIds, user.id]
              const nextReactions = reactions.map((reaction, index) =>
                index === existingIndex ? { ...reaction, userIds } : reaction,
              )
              return {
                ...item,
                reactions: userIds.length ? nextReactions : nextReactions.filter((_, index) => index !== existingIndex),
              }
            }),
          }))
          return { ok: true, message: 'Reaction updated.' }
        },

        rateRide: (rideId, requestId, rating) => {
          const user = currentUser()
          const ride = get().rides.find((item) => item.id === rideId)
          if (!user || !ride) return fail('Ride not found.')
          if (ride.status !== 'completed') return fail('You can rate after the ride is completed.')
          if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Rating must be between 1 and 5.')
          const isDriver = ride.driverId === user.id
          const activeRequests = ride.requests.filter((request) => ['accepted', 'boarded'].includes(request.status))
          const riderRequest = activeRequests.find((request) => request.riderId === user.id)
          if (!isDriver && !riderRequest) return fail('You are not a participant in this ride.')
          const request = requestId
            ? activeRequests.find((item) => item.id === requestId)
            : isDriver
              ? activeRequests.find((item) => item.driverRating === undefined) || activeRequests[0]
              : riderRequest
          if (!request) return fail('Choose a rider to rate.')
          if (!isDriver && request.riderId !== user.id) return fail('You can only rate your own trip.')
          if (isDriver && request.riderId === user.id) return fail('You cannot rate yourself.')
          const targetId = isDriver ? request.riderId : ride.driverId
          const target = get().users.find((item) => item.id === targetId)
          if (!target) return fail('User not found.')
          const alreadyRated = isDriver ? request.driverRating !== undefined : request.riderRating !== undefined
          if (alreadyRated) return fail('You have already rated this trip.')
          const userRatingCount = target.ratingCount ?? Math.max(1, (target.tripsTaken || 0) + (target.tripsGiven || 0))
          const newUserRating = nextRating(target.rating, userRatingCount, rating)
          const driverRatingCount = target.driver?.ratingCount ?? Math.max(1, target.tripsGiven || 0)
          const newDriverRating = !isDriver && target.driver
            ? nextRating(target.driver.rating, driverRatingCount, rating)
            : newUserRating
          set((state) => ({
            users: state.users.map((item) => {
              if (item.id !== targetId) return item
              const updated = { ...item, rating: newUserRating, ratingCount: userRatingCount + 1 }
              if (!isDriver && item.driver) {
                return {
                  ...updated,
                  driver: { ...item.driver, rating: newDriverRating, ratingCount: driverRatingCount + 1 },
                }
              }
              return updated
            }),
            rides: state.rides.map((item) => {
              if (item.id === rideId) {
                return {
                  ...item,
                  driverRating: !isDriver ? newDriverRating : item.driverRating,
                  requests: item.requests.map((entry) =>
                    entry.id === request.id
                      ? isDriver
                        ? { ...entry, driverRating: rating }
                        : { ...entry, riderRating: rating, rated: true }
                      : entry,
                  ),
                }
              }
              if (!isDriver && item.driverId === targetId) return { ...item, driverRating: newDriverRating }
              return item
            }),
          }))
          return succeed(`Thanks for rating ${target.name}.`)
        },
      }
    },
    {
      name: 'waywego-app-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        users: state.users,
        rides: state.rides,
        messages: state.messages,
        currentUserId: state.currentUserId,
      }),
      merge: (persisted, current) => {
        const saved = persisted && typeof persisted === 'object' ? persisted as Partial<AppState> : {}
        const users = Array.isArray(saved.users) ? saved.users.map(normalizeSavedUser) : current.users
        const rides = Array.isArray(saved.rides)
          ? saved.rides.map((ride) => normalizeSavedRide(ride, users))
          : current.rides
        return {
          ...current,
          ...saved,
          users,
          rides,
          messages: Array.isArray(saved.messages) ? saved.messages : current.messages,
          toasts: [],
        }
      },
    },
  ),
)

const brandName = (brand: PaymentCard['brand'] | 'applepay' | 'googlepay'): string => {
  if (brand === 'applepay') return 'Apple Pay'
  if (brand === 'googlepay') return 'Google Pay'
  if (brand === 'visa') return 'Visa'
  return 'Mastercard'
}

export const useCurrentUser = (): User | null =>
  useAppStore((state) => state.users.find((user) => user.id === state.currentUserId) || null)

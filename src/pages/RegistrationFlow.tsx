import { useState, type FormEvent } from 'react'
import { useAppStore } from '../store'
import { navigate } from '../router'
import type {
  Car,
  DocumentScan,
  DocumentType,
  DriverDocuments,
  Emirate,
  Preferences,
  Role,
} from '../types'
import { Badge, Button, Card, Field, PageHeader, SelectInput, TextInput } from '../components/UI'
import { Icon } from '../components/Icon'
import { EmojiIcon } from '../components/EmojiIcon'
import { isValidCarYear, isValidEmail, preferencesWith } from '../utils'

const emirates: Emirate[] = ['Dubai', 'Sharjah', 'Abu Dhabi', 'Ajman', 'Ras Al Khaimah', 'Umm Al Quwain', 'Fujairah']

type Step = 'role' | 'details' | 'preferences' | 'documents' | 'car' | 'review'
type RoleChoice = Role | 'both'
type RegistrationPreference = 'eating' | 'music' | 'reading' | 'sleeping' | 'socializing'

const stepTitles: Record<Step, string> = {
  role: 'Choose your role',
  details: 'Your details',
  preferences: 'Your preferences',
  documents: 'Driver documents',
  car: 'Car details',
  review: 'Review & confirm',
}

const registrationPreferences: Array<{ key: RegistrationPreference; label: string; icon: string }> = [
  { key: 'eating', label: 'Eating', icon: '🍽' },
  { key: 'music', label: 'Music', icon: '♪' },
  { key: 'reading', label: 'Reading', icon: '▤' },
  { key: 'sleeping', label: 'Sleeping', icon: '☾' },
  { key: 'socializing', label: 'Socializing', icon: '◌' },
]

const emptyCar = (): Car => ({
  make: '',
  model: '',
  color: '',
  plate: '',
  plateCode: '',
  plateNumber: '',
  year: '',
  emirate: 'Dubai',
  seats: 4,
})

const demoCar = (): Car => ({
  make: 'Toyota',
  model: 'Prado',
  color: 'White',
  plate: 'Z 76252',
  plateCode: 'Z',
  plateNumber: '76252',
  year: '2019',
  emirate: 'Dubai',
  seats: 7,
})

function documentLabel(type: DocumentType): string {
  return type === 'drivingLicence' ? 'Driving licence' : 'Car registration card'
}

function DocumentScanCard({
  type,
  scan,
  preview,
  onFile,
  onDemo,
}: {
  type: DocumentType
  scan?: DocumentScan
  preview?: string
  onFile: (file: File | undefined) => void
  onDemo: () => void
}) {
  const label = documentLabel(type)
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-brand-50 p-2 text-brand-600"><Icon name="document" size={22} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-ink-900">{label}</h3>
            {scan && <Badge tone={scan.status === 'manual' ? 'gray' : 'green'}>{scan.status === 'demo' ? 'Demo scan' : scan.status === 'uploaded' ? 'Image attached' : 'Manual entry'}</Badge>}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            {scan ? scan.fileName || 'Details ready for review' : 'Take a photo or upload a clear image.'}
          </p>
        </div>
      </div>
      {preview && <img src={preview} alt={`${label} preview`} className="mt-3 max-h-36 w-full rounded-xl object-cover" />}
      <div className="mt-3 flex flex-wrap gap-2">
        <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-100">
          <Icon name="camera" size={16} />Scan / upload
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(event) => {
              onFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
        <Button variant="ghost" className="min-h-10 px-3 py-2 text-xs" onClick={onDemo}>Use demo scan</Button>
      </div>
    </Card>
  )
}

export function RegistrationFlow({ onCancel }: { onCancel: () => void }) {
  const users = useAppStore((state) => state.users)
  const register = useAppStore((state) => state.register)
  const [step, setStep] = useState<Step>('role')
  const [roleChoice, setRoleChoice] = useState<RoleChoice>('rider')
  const [details, setDetails] = useState({
    name: '',
    email: '',
    phone: '',
    university: '',
    emirate: 'Dubai' as Emirate,
    password: '',
  })
  const [prefs, setPrefs] = useState<Preferences>(preferencesWith())
  const [documents, setDocuments] = useState<DriverDocuments>({})
  const [previews, setPreviews] = useState<Partial<Record<DocumentType, string>>>({})
  const [car, setCar] = useState<Car>(emptyCar)
  const [error, setError] = useState('')

  const roles: Role[] = roleChoice === 'both' ? ['rider', 'driver'] : [roleChoice]
  const isDriver = roles.includes('driver')
  const steps: Step[] = isDriver
    ? ['role', 'details', 'preferences', 'documents', 'car', 'review']
    : ['role', 'details', 'preferences', 'review']
  const stepIndex = Math.max(0, steps.indexOf(step))

  const goBack = () => {
    setError('')
    if (step === 'role') onCancel()
    else if (step === 'details') setStep('role')
    else if (step === 'preferences') setStep('details')
    else if (step === 'documents') setStep('preferences')
    else if (step === 'car') setStep('documents')
    else setStep(isDriver ? 'car' : 'preferences')
  }

  const validateDetails = (): string => {
    if (details.name.trim().length < 2) return 'Please enter your full name.'
    if (!isValidEmail(details.email)) return 'Please enter a valid email address.'
    if (details.phone.trim().length < 7) return 'Please enter a valid phone number.'
    if (!details.university.trim()) return 'Please enter your university.'
    if (details.password.length < 6) return 'Password must be at least 6 characters.'
    if (users.some((user) => user.email.toLowerCase() === details.email.trim().toLowerCase())) {
      return 'An account with this email already exists. Try logging in instead.'
    }
    return ''
  }

  const submitDetails = (event: FormEvent) => {
    event.preventDefault()
    const validationError = validateDetails()
    if (validationError) return setError(validationError)
    setError('')
    setStep('preferences')
  }

  const updateCar = (patch: Partial<Car>) => {
    setCar((current) => {
      const next = { ...current, ...patch }
      if (patch.plateCode !== undefined || patch.plateNumber !== undefined) {
        next.plate = `${next.plateCode || ''} ${next.plateNumber || ''}`.trim()
      }
      return next
    })
    setError('')
  }

  const validateCar = (): string => {
    if (!car.make.trim() || !car.model.trim() || !car.color.trim()) return 'Complete the car make, model and color.'
    if (!car.plateCode?.trim() || !car.plateNumber?.trim()) return 'Enter the plate code and plate number.'
    if (!car.year?.trim()) return 'Enter the car year.'
    if (!isValidCarYear(car.year)) return 'Enter a valid car year.'
    if (!Number.isInteger(Number(car.seats)) || Number(car.seats) < 1 || Number(car.seats) > 8) return 'Seats must be between 1 and 8.'
    return ''
  }

  const submitCar = (event: FormEvent) => {
    event.preventDefault()
    const validationError = validateCar()
    if (validationError) return setError(validationError)
    updateCar({ seats: Number(car.seats) })
    setError('')
    setStep('review')
  }

  const handleDocumentFile = (type: DocumentType, file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Choose an image of the document.')
    if (file.size > 5 * 1024 * 1024) return setError('Please choose an image smaller than 5 MB.')
    const preview = URL.createObjectURL(file)
    setPreviews((current) => ({ ...current, [type]: preview }))
    const scan: DocumentScan = { type, status: 'uploaded', fileName: file.name, scannedAt: Date.now() }
    setDocuments((current) => ({ ...current, [type]: scan }))
    setError('')
  }

  const useDemoScan = (type: DocumentType) => {
    const scan: DocumentScan = {
      type,
      status: 'demo',
      fileName: `Demo ${documentLabel(type).toLowerCase()}`,
      scannedAt: Date.now(),
    }
    setDocuments((current) => ({ ...current, [type]: scan }))
    if (type === 'carRegistration') setCar(demoCar())
    setError('')
  }

  const enterManually = () => {
    setDocuments({
      drivingLicence: { type: 'drivingLicence', status: 'manual' },
      carRegistration: { type: 'carRegistration', status: 'manual' },
    })
    setError('')
    setStep('car')
  }

  const submitRegistration = () => {
    setError('')
    if (isDriver) {
      const carError = validateCar()
      if (carError) {
        setError(carError)
        setStep('car')
        return
      }
      if (!documents.drivingLicence || !documents.carRegistration) {
        setError('Add both driver documents or choose manual entry.')
        setStep('documents')
        return
      }
    }
    const result = register({
      name: details.name.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
      password: details.password,
      university: details.university.trim(),
      emirate: details.emirate,
      roles,
      car: isDriver ? { ...car, seats: Number(car.seats) } : undefined,
      riderPrefs: prefs,
      driverPrefs: prefs,
      documents: isDriver ? documents : undefined,
    })
    if (result.ok) navigate('/registration-success')
    else setError(result.message)
  }

  const selectedPreferenceLabels = registrationPreferences
    .filter((item) => Boolean(prefs[item.key]))
    .map((item) => item.label)

  return (
    <div className="app-auth-page min-h-screen bg-[#F6F7F2] px-4 py-5">
      <div className="mx-auto w-full">
        <PageHeader
          title="Registration"
          subtitle={`Step ${stepIndex + 1} of ${steps.length} · ${stepTitles[step]}`}
          onBack={goBack}
        />
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-brand-100">
          <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} />
        </div>

        <div className="mt-5 space-y-4">
          {step === 'role' && (
            <>
              <div><h1 className="text-2xl font-bold text-ink-900">How will you use WayWeGo?</h1><p className="mt-2 text-sm leading-relaxed text-gray-500">Choose rider, driver, or both. You can update your role later.</p></div>
              <div className="space-y-3">
                {([
                  { id: 'rider' as RoleChoice, title: 'I want to ride', description: 'Find and book carpool rides', icon: 'search' },
                  { id: 'driver' as RoleChoice, title: 'I want to drive', description: 'Offer rides with your car', icon: 'car' },
                  { id: 'both' as RoleChoice, title: 'Both', description: 'Ride and drive with WayWeGo', icon: 'users' },
                ]).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={roleChoice === item.id}
                    onClick={() => { setRoleChoice(item.id); setError('') }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${roleChoice === item.id ? 'border-brand-500 bg-brand-50' : 'border-[#e3ebe3] bg-white hover:border-gray-300'}`}
                  >
                    <span className={`rounded-xl p-2 ${roleChoice === item.id ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-500'}`}><Icon name={item.icon} /></span>
                    <span className="flex-1"><span className="block font-semibold text-ink-900">{item.title}</span><span className="mt-1 block text-xs text-gray-500">{item.description}</span></span>
                    <span className={`h-5 w-5 rounded-full border ${roleChoice === item.id ? 'border-brand-600 bg-brand-600' : 'border-gray-300'}`} />
                  </button>
                ))}
              </div>
              <Button full onClick={() => { setError(''); setStep('details') }}>Continue</Button>
            </>
          )}

          {step === 'details' && (
            <form onSubmit={submitDetails} className="space-y-4">
              <div><h1 className="text-2xl font-bold text-ink-900">Tell us about you</h1><p className="mt-2 text-sm text-gray-500">These details will be used for your WayWeGo account.</p></div>
              <Card className="space-y-4">
                <Field label="Full name"><TextInput value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} placeholder="Your full name" autoComplete="name" required /></Field>
                <Field label="Email"><TextInput type="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} placeholder="you@university.ac.ae" autoComplete="email" required /></Field>
                <Field label="Phone"><TextInput type="tel" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} placeholder="+971 50 000 0000" autoComplete="tel" required /></Field>
                <Field label="University"><TextInput value={details.university} onChange={(event) => setDetails({ ...details, university: event.target.value })} placeholder="Your university" required /></Field>
                <Field label="Home emirate"><SelectInput value={details.emirate} onChange={(event) => setDetails({ ...details, emirate: event.target.value as Emirate })}>{emirates.map((item) => <option key={item}>{item}</option>)}</SelectInput></Field>
                <Field label="Password" hint="At least 6 characters"><TextInput type="password" value={details.password} onChange={(event) => setDetails({ ...details, password: event.target.value })} placeholder="Create a password" autoComplete="new-password" required /></Field>
              </Card>
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
              <Button type="submit" full>Continue</Button>
            </form>
          )}

          {step === 'preferences' && (
            <>
              <div><h1 className="text-2xl font-bold text-ink-900">Preference</h1><p className="mt-2 text-sm leading-relaxed text-gray-500">Choose the activities or behaviors that make you comfortable with your carpool partners.</p></div>
              <Card className="space-y-2">
                {registrationPreferences.map((item) => {
                  const selected = Boolean(prefs[item.key])
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPrefs((current) => ({ ...current, [item.key]: !selected }))}
                      className="flex w-full items-center gap-3 rounded-xl border border-[#e3ebe3] px-3 py-3 text-left hover:border-brand-300"
                    >
                      <EmojiIcon value={item.icon} size={18} /><span className="flex-1 text-sm font-medium text-gray-700">{item.label}</span>
                      <span className={`relative h-6 w-11 rounded-full transition ${selected ? 'bg-brand-600' : 'bg-gray-200'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${selected ? 'left-[22px]' : 'left-0.5'}`} /></span>
                    </button>
                  )
                })}
              </Card>
              <div className="flex gap-2"><Button variant="ghost" full onClick={() => { setPrefs(preferencesWith()); setStep(isDriver ? 'documents' : 'review') }}>Skip for now</Button><Button full onClick={() => { setError(''); setStep(isDriver ? 'documents' : 'review') }}>Save My Preferences</Button></div>
              <p className="text-center text-xs text-gray-400">You can change these defaults later.</p>
            </>
          )}

          {step === 'documents' && (
            <>
              <div><h1 className="text-2xl font-bold text-ink-900">Driver documents</h1><p className="mt-2 text-sm leading-relaxed text-gray-500">Scan your driving licence and car registration card. You’ll review the extracted car details next.</p></div>
              <div className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">Demo mode: images stay in this browser and are not uploaded. “Use demo scan” fills sample details so you can test the flow.</div>
              <DocumentScanCard type="drivingLicence" scan={documents.drivingLicence} preview={previews.drivingLicence} onFile={(file) => handleDocumentFile('drivingLicence', file)} onDemo={() => useDemoScan('drivingLicence')} />
              <DocumentScanCard type="carRegistration" scan={documents.carRegistration} preview={previews.carRegistration} onFile={(file) => handleDocumentFile('carRegistration', file)} onDemo={() => useDemoScan('carRegistration')} />
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
              <Button full disabled={!documents.drivingLicence || !documents.carRegistration} onClick={() => { setError(''); setStep('car') }}>Review car details</Button>
              <Button variant="ghost" full onClick={enterManually}>Enter details manually instead</Button>
            </>
          )}

          {step === 'car' && (
            <form onSubmit={submitCar} className="space-y-4">
              <div><h1 className="text-2xl font-bold text-ink-900">Car Details</h1><p className="mt-2 text-sm leading-relaxed text-gray-500">Review the scanned details and edit anything that looks incorrect.</p></div>
              {(documents.carRegistration?.status === 'demo' || documents.carRegistration?.status === 'uploaded') && <Badge tone="green"><Icon name="check" size={12} className="mr-1" />Registration card scanned</Badge>}
              <Card className="space-y-4">
                <div className="grid grid-cols-2 gap-3"><Field label="Plate code"><TextInput value={car.plateCode || ''} onChange={(event) => updateCar({ plateCode: event.target.value.toUpperCase() })} placeholder="Z" required /></Field><Field label="Plate number"><TextInput value={car.plateNumber || ''} onChange={(event) => updateCar({ plateNumber: event.target.value })} placeholder="76252" required /></Field></div>
                <Field label="Emirate"><SelectInput value={car.emirate} onChange={(event) => updateCar({ emirate: event.target.value as Emirate })}>{emirates.map((item) => <option key={item}>{item}</option>)}</SelectInput></Field>
                <div className="grid grid-cols-2 gap-3"><Field label="Make"><TextInput value={car.make} onChange={(event) => updateCar({ make: event.target.value })} placeholder="Toyota" required /></Field><Field label="Model"><TextInput value={car.model} onChange={(event) => updateCar({ model: event.target.value })} placeholder="Prado" required /></Field></div>
                <div className="grid grid-cols-2 gap-3"><Field label="Year"><TextInput inputMode="numeric" value={car.year || ''} onChange={(event) => updateCar({ year: event.target.value })} placeholder="2019" required /></Field><Field label="Seats"><TextInput type="number" min={1} max={8} value={car.seats} onChange={(event) => updateCar({ seats: Number(event.target.value) })} required /></Field></div>
                <Field label="Color"><TextInput value={car.color} onChange={(event) => updateCar({ color: event.target.value })} placeholder="White" required /></Field>
              </Card>
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
              <Button type="submit" full>Confirm car details</Button>
            </form>
          )}

          {step === 'review' && (
            <>
              <div><h1 className="text-2xl font-bold text-ink-900">Review your registration</h1><p className="mt-2 text-sm leading-relaxed text-gray-500">Check your details before creating your account.</p></div>
              <Card>
                <div className="flex items-center justify-between"><h2 className="font-bold text-ink-900">Account</h2><button type="button" onClick={() => setStep('details')} className="text-xs font-semibold text-brand-600">Edit</button></div>
                <div className="mt-3 space-y-1 text-sm text-gray-600"><p className="font-medium text-ink-900">{details.name}</p><p>{details.email}</p><p>{details.phone}</p><p>{details.university} · {details.emirate}</p></div>
                <div className="mt-3 flex gap-2">{roles.map((role) => <Badge key={role} tone="brand">{role}</Badge>)}</div>
              </Card>
              <Card>
                <div className="flex items-center justify-between"><h2 className="font-bold text-ink-900">Preferences</h2><button type="button" onClick={() => setStep('preferences')} className="text-xs font-semibold text-brand-600">Edit</button></div>
                <p className="mt-2 text-sm text-gray-600">{selectedPreferenceLabels.length ? selectedPreferenceLabels.join(' · ') : 'Default preferences'}</p>
              </Card>
              {isDriver && (
                <Card>
                  <div className="flex items-center justify-between"><h2 className="font-bold text-ink-900">Car details</h2><button type="button" onClick={() => setStep('car')} className="text-xs font-semibold text-brand-600">Edit</button></div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-gray-400">Plate</p><p className="mt-1 font-medium text-ink-800">{car.plateCode} {car.plateNumber}</p></div><div><p className="text-xs text-gray-400">Emirate</p><p className="mt-1 font-medium text-ink-800">{car.emirate}</p></div><div><p className="text-xs text-gray-400">Make & model</p><p className="mt-1 font-medium text-ink-800">{car.make} {car.model}</p></div><div><p className="text-xs text-gray-400">Year & seats</p><p className="mt-1 font-medium text-ink-800">{car.year} · {car.seats} seats</p></div></div>
                  <div className="mt-3 flex flex-wrap gap-2"><Badge tone={documents.drivingLicence?.status === 'manual' ? 'gray' : 'green'}>Licence: {documents.drivingLicence?.status || 'missing'}</Badge><Badge tone={documents.carRegistration?.status === 'manual' ? 'gray' : 'green'}>Card: {documents.carRegistration?.status || 'missing'}</Badge></div>
                </Card>
              )}
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
              <Button full onClick={submitRegistration}>Confirm registration</Button>
              <p className="text-center text-xs leading-relaxed text-gray-400">By continuing, you agree to use WayWeGo responsibly and share rides safely.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

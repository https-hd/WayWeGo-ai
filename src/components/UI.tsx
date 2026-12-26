import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useAppStore } from '../store'
import type { Preferences, Toast } from '../types'
import { cn, initials, preferenceLabels } from '../utils'
import { Icon } from './Icon'

export function Button({
  variant = 'primary',
  full = false,
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; full?: boolean }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-brand-600 text-white shadow-sm hover:bg-brand-700',
        variant === 'secondary' && 'border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100',
        variant === 'ghost' && 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
        variant === 'danger' && 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
        full && 'w-full',
        className,
      )}
      {...props}
    />
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-2xl border border-gray-200 bg-white p-4 shadow-card', className)}>{children}</div>
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-500">{hint}</span>}
    </label>
  )
}

const inputClass = 'w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none'

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputClass, props.className)} />
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputClass, props.className)} />
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputClass, 'min-h-24 resize-y', props.className)} />
}

export function PageHeader({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} className="rounded-full p-2 text-gray-600 hover:bg-gray-100" aria-label="Go back">
            <Icon name="back" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="truncate text-xs text-gray-500">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}

export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: 'gray' | 'green' | 'red' | 'amber' | 'brand' }) {
  const tones = {
    gray: 'bg-gray-100 text-gray-600',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    amber: 'bg-amber-50 text-amber-700',
    brand: 'bg-brand-50 text-brand-700',
  }
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold', tones[tone])}>{children}</span>
}

export function StatusBadge({ status }: { status: string }) {
  const tone = status === 'completed' || status === 'accepted' || status === 'boarded'
    ? 'green'
    : status === 'started' || status === 'pending'
      ? 'amber'
      : status === 'declined' || status === 'cancelled'
        ? 'red'
        : 'brand'
  return <Badge tone={tone}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-16 w-16 text-lg' }
  return (
    <div className={cn('flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700', sizes[size])} aria-label={name}>
      {initials(name)}
    </div>
  )
}

export function EmptyState({ icon = 'search', title, description, action }: { icon?: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-brand-50 p-3 text-brand-600"><Icon name={icon} size={26} /></div>
      <h2 className="font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 max-w-xs text-sm leading-relaxed text-gray-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close dialog" />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-float">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-gray-500 hover:bg-gray-100" aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useAppStore((state) => state.removeToast)
  useEffect(() => {
    const timer = window.setTimeout(() => removeToast(toast.id), 4500)
    return () => window.clearTimeout(timer)
  }, [toast.id, removeToast])
  return (
    <div className={cn(
      'pointer-events-auto flex w-full items-start gap-2 rounded-xl px-4 py-3 text-sm shadow-float',
      toast.kind === 'success' && 'bg-emerald-700 text-white',
      toast.kind === 'error' && 'bg-red-700 text-white',
      toast.kind === 'info' && 'bg-gray-800 text-white',
    )} role="status">
      <span className="mt-0.5">{toast.kind === 'success' ? <Icon name="check" size={17} /> : toast.kind === 'error' ? <Icon name="close" size={17} /> : <Icon name="bell" size={17} />}</span>
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button type="button" onClick={() => removeToast(toast.id)} className="rounded p-0.5 opacity-80 hover:opacity-100" aria-label="Dismiss notification"><Icon name="close" size={15} /></button>
    </div>
  )
}

export function ToastStack() {
  const toasts = useAppStore((state) => state.toasts)
  return <div className="pointer-events-none fixed left-1/2 top-3 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">{toasts.map((toast) => <ToastItem key={toast.id} toast={toast} />)}</div>
}

export function PreferenceToggles({ prefs, onChange }: { prefs: Preferences; onChange: (prefs: Preferences) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {preferenceLabels.map((item) => {
          const key = item.key as Exclude<keyof Preferences, 'gender'>
          const selected = Boolean(prefs[key])
          return (
            <button
              type="button"
              key={item.key}
              aria-pressed={selected}
              onClick={() => onChange({ ...prefs, [key]: !selected })}
              className={cn(
                'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition',
                selected ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
              )}
            >
              <span className="text-base" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
              <span className={cn('ml-auto h-4 w-4 rounded-full border', selected ? 'border-brand-600 bg-brand-600' : 'border-gray-300')} />
            </button>
          )
        })}
      </div>
      <Field label="Passenger preference">
        <SelectInput value={prefs.gender} onChange={(event) => onChange({ ...prefs, gender: event.target.value as Preferences['gender'] })}>
          <option value="any">Any gender</option>
          <option value="female">Prefer female passengers</option>
          <option value="male">Prefer male passengers</option>
        </SelectInput>
      </Field>
    </div>
  )
}

export function RatingInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="flex justify-center gap-1" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((rating) => (
        <button key={rating} type="button" onClick={() => onChange(rating)} className={cn('rounded-lg p-1 text-3xl', rating <= value ? 'text-amber-400' : 'text-gray-300')} aria-label={`${rating} star${rating > 1 ? 's' : ''}`}>
          ★
        </button>
      ))}
    </div>
  )
}

export function RouteMap({ from, to }: { from: string; to: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-slate-50">
      <svg viewBox="0 0 320 130" className="h-32 w-full" role="img" aria-label={`Route from ${from} to ${to}`}>
        <rect width="320" height="130" fill="#f1f5f9" />
        <path d="M0 25h320M0 65h320M0 105h320M60 0v130M150 0v130M250 0v130" stroke="#e2e8f0" strokeWidth="1" />
        <path d="M45 95C95 95 90 35 155 35s70 60 120 60" fill="none" stroke="#6366f1" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 5" />
        <circle cx="45" cy="95" r="8" fill="#4f46e5" /><circle cx="45" cy="95" r="3" fill="white" />
        <circle cx="275" cy="95" r="8" fill="#14b8a6" /><circle cx="275" cy="95" r="3" fill="white" />
        <text x="18" y="119" fontSize="10" fill="#475569">{from.length > 24 ? `${from.slice(0, 23)}…` : from}</text>
        <text x="205" y="119" fontSize="10" fill="#475569">{to.length > 20 ? `${to.slice(0, 19)}…` : to}</text>
      </svg>
    </div>
  )
}

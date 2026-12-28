import { useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useAppStore } from '../store'
import type { Preferences, Toast } from '../types'
import { cn, initials, preferenceLabels } from '../utils'
import { Icon } from './Icon'
import { EmojiIcon } from './EmojiIcon'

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
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-brand-900 text-white shadow-sm hover:bg-brand-800',
        variant === 'secondary' && 'border border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100',
        variant === 'ghost' && 'text-gray-600 hover:bg-brand-50 hover:text-brand-900',
        variant === 'danger' && 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
        full && 'w-full',
        className,
      )}
      {...props}
    />
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  // A colored card must not inherit the default white background through CSS order.
  const hasCustomBackground = /(?:^|\s)(?:bg-|from-|via-|to-)/.test(className)
  return <div className={cn('rounded-3xl border border-[#e3ebe3] p-4 shadow-card', !hasCustomBackground && 'bg-white', className)}>{children}</div>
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

const inputClass = 'w-full rounded-2xl border border-[#dce5dc] bg-white px-4 py-3.5 text-sm text-ink-900 placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100'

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
    <header className="sticky top-0 z-20 border-b border-[#e7ede6] bg-[#F6F7F2]/90 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} className="rounded-full p-2 text-gray-600 hover:bg-gray-100" aria-label="Go back">
            <Icon name="back" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold tracking-tight text-ink-900">{title}</h1>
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
    brand: 'bg-brand-100 text-brand-800',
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

export function Avatar({ name, size = 'md', src, userId }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; src?: string | null; userId?: string }) {
  const [failed, setFailed] = useState(false)
  const storedSrc = useAppStore((state) => state.users.find((user) => user.id === userId)?.avatarUrl)
  const imageSrc = src === undefined ? storedSrc ?? undefined : src ?? undefined
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-16 w-16 text-lg', xl: 'h-12 w-12 text-base' }
  useEffect(() => setFailed(false), [imageSrc])
  return (
    <div className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-100 font-bold text-brand-800 ring-4 ring-white', sizes[size])} aria-label={name} title={name}>
      {imageSrc && !failed
        ? <img src={imageSrc} alt="" aria-hidden="true" draggable={false} className="h-full w-full object-cover" onError={() => setFailed(true)} />
        : initials(name)}
    </div>
  )
}

export function EmptyState({ icon = 'search', title, description, action }: { icon?: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#dce7dc] bg-white/80 px-6 py-10 text-center">
      <div className={`mb-3 rounded-full p-3 ${icon === 'leaf' ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-100 text-brand-700'}`}><Icon name={icon} size={26} /></div>
      <h2 className="font-semibold text-ink-900">{title}</h2>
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
    <div className="app-modal fixed inset-0 z-50 flex items-end justify-center bg-ink-900/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close dialog" />
      <div className="relative w-full max-w-md rounded-[28px] bg-white p-5 shadow-float">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-ink-900">{title}</h2>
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
      'pointer-events-auto flex w-full items-start gap-2 rounded-2xl px-4 py-3 text-sm shadow-float',
      toast.kind === 'success' && 'bg-brand-800 text-white',
      toast.kind === 'error' && 'bg-red-700 text-white',
      toast.kind === 'info' && 'bg-ink-800 text-white',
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
                selected ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-[#e3ebe3] bg-white text-gray-600 hover:border-gray-300',
              )}
            >
              <EmojiIcon value={item.icon} size={16} />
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

export { RouteMap } from './RouteMap'

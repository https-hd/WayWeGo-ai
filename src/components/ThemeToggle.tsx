import { useTheme } from '../theme'
import { cn } from '../utils'
import { Icon } from './Icon'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn('flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-muted px-3 py-3 text-left transition hover:border-brand-300', className)}
      aria-label={dark ? 'Switch to light appearance' : 'Switch to dark appearance'}
      aria-pressed={dark}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon name={dark ? 'sun' : 'moon'} size={18} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-app-text">Dark mode</span>
        <span className="mt-0.5 block text-[11px] text-app-muted">{dark ? 'On · easy on the eyes' : 'Off · light appearance'}</span>
      </span>
      <span className={cn('rounded-full px-2.5 py-1 text-[10px] font-bold', dark ? 'bg-brand-600 text-white' : 'bg-surface text-app-muted')}>{dark ? 'On' : 'Off'}</span>
    </button>
  )
}

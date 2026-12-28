import { useEffect, useState } from 'react'
import { getInstallSnapshot, promptForInstall, subscribeToInstallChanges } from '../pwa'
import { Icon } from './Icon'

const deployedAppUrl = 'https://https-hd.github.io/WayWeGo-ai/'

export function InstallAppButton() {
  const [snapshot, setSnapshot] = useState(getInstallSnapshot)
  const [helpOpen, setHelpOpen] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => subscribeToInstallChanges(() => setSnapshot(getInstallSnapshot())), [])

  const install = async () => {
    setFeedback('')
    const result = await promptForInstall()
    if (result === 'accepted') {
      setHelpOpen(false)
      setFeedback('WayWeGo is ready to install.')
      return
    }
    if (result === 'dismissed') {
      setHelpOpen(true)
      setFeedback('Installation was cancelled. You can try again anytime.')
      return
    }
    setHelpOpen(true)
    setFeedback(result === 'error' ? 'The browser could not open installation. Use the steps below.' : 'Use your browser’s install option, or open the deployed app below.')
  }

  if (snapshot.installed) {
    return (
      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-3" role="status">
        <div className="flex items-center gap-2 text-sm font-semibold text-brand-800"><Icon name="check" size={18} />WayWeGo is installed</div>
        <p className="mt-1 text-xs text-brand-700">Open it from your home screen or app launcher.</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-3">
      <button type="button" onClick={() => void install()} className="flex w-full items-center gap-3 rounded-xl px-1 py-1 text-left text-sm font-semibold text-brand-900 transition hover:text-brand-700" aria-label="Install WayWeGo app">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-lime-300"><Icon name="download" size={18} /></span>
        <span className="flex-1">Install WayWeGo</span>
        <Icon name="forward" size={16} className="text-brand-600" />
      </button>
      <p className="mt-1 px-1 text-[11px] leading-relaxed text-brand-700">Install on iPhone, iPad, or Android from your browser.</p>
      {feedback && <p className="mt-2 px-1 text-[11px] leading-relaxed text-brand-700" aria-live="polite">{feedback}</p>}
      {helpOpen && (
        <div className="mt-3 rounded-xl border border-brand-100 bg-white/80 p-3 text-[11px] leading-relaxed text-gray-600" role="status">
          <p className="font-semibold text-ink-800">Install from your browser</p>
          <p className="mt-1"><span className="font-medium text-ink-700">Android (Chrome/Edge):</span> open the browser menu → Install app.</p>
          <p className="mt-1"><span className="font-medium text-ink-700">iPhone/iPad (Safari):</span> Share → Add to Home Screen.</p>
          <p className="mt-2 font-medium text-ink-700">WayWeGo is an installable web app, not an App Store or Play Store download.</p>
          <a href={deployedAppUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-semibold text-brand-700 underline underline-offset-2">
            Open the deployed app <Icon name="forward" size={13} />
          </a>
        </div>
      )}
    </div>
  )
}

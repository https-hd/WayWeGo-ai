import { useEffect } from 'react'
import { Icon } from './Icon'

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onComplete, reduceMotion ? 900 : 3600)
    return () => window.clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="splash-screen fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0b1310] p-4" role="dialog" aria-modal="true" aria-label="WayWeGo welcome">
      <div className="splash-card relative isolate flex h-[calc(100vh-2rem)] max-h-[640px] min-h-[520px] w-full max-w-[360px] flex-col overflow-hidden rounded-[36px] bg-[#111a17] shadow-2xl">
        <img src="./images/waywego-intro.jpg" alt="A silver car ready for your next shared journey" className="splash-image absolute inset-0 h-full w-full object-cover object-center" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b1310]/30 via-[#0b1310]/20 to-[#0b1310]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#0b1310] via-[#0b1310]/75 to-transparent" />
        <svg className="splash-route pointer-events-none absolute -right-5 top-16 h-56 w-56 text-white/25" viewBox="0 0 200 200" fill="none" aria-hidden="true">
          <path d="M180 10C100 30 140 90 60 100S40 170 10 180" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="120" cy="62" r="5" fill="currentColor" />
          <circle cx="55" cy="105" r="3" fill="currentColor" />
        </svg>

        <div className="relative z-10 flex items-center justify-between p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-lime-300 text-[#111a17] shadow-card"><Icon name="leaf" size={18} /></span>
            <span className="text-lg font-bold tracking-tight text-white">WayWeGo</span>
          </div>
          <button type="button" onClick={onComplete} className="rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md transition hover:bg-white/15 hover:text-white">Skip</button>
        </div>

        <div className="relative z-10 mt-auto p-6">
          <div className="splash-copy">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-lime-300">Your next journey</p>
            <h1 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-white">Premium rides.<br />Go together.</h1>
            <p className="mt-3 max-w-[280px] text-sm font-normal leading-relaxed text-white/70">Shared journeys across Dubai &amp; Sharjah.<br />Simple, sustainable, and made for you.</p>
          </div>
          <button type="button" onClick={onComplete} className="splash-button mt-7 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#111a17] shadow-lg transition hover:bg-lime-100">
            Let&apos;s go! <Icon name="forward" size={18} />
          </button>
          <div className="mt-5 h-0.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
            <div className="splash-progress-bar h-full w-full origin-left rounded-full bg-lime-300" />
          </div>
        </div>
      </div>
    </div>
  )
}

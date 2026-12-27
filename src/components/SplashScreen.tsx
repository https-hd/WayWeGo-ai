import { useEffect } from 'react'
import { Icon } from './Icon'
import { LogoMark } from './LogoMark'

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onComplete, reduceMotion ? 900 : 3600)
    return () => window.clearTimeout(timer)
  }, [onComplete])

  return (
    <div className="splash-screen fixed inset-0 z-[100] overflow-y-auto bg-[#160f12]" role="dialog" aria-modal="true" aria-label="WayWeGo welcome">
      <div className="splash-card relative isolate flex h-[100dvh] min-h-[480px] w-full flex-col overflow-hidden bg-[#160f12] text-white">
        <img src="./images/waywego-intro.jpg" alt="A silver car ready for your next shared journey" className="splash-image absolute inset-0 h-full w-full object-cover object-[center_58%]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#160f12]/55 via-[#160f12]/20 to-[#160f12]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-[#160f12] via-[#160f12]/85 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#4e1220]/35 via-transparent to-[#160f12]/25" />
        <svg className="splash-route pointer-events-none absolute -right-12 top-[18%] h-64 w-64 text-white/20" viewBox="0 0 200 200" fill="none" aria-hidden="true">
          <path d="M180 10C100 30 140 90 60 100S40 170 10 180" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 8" />
          <circle className="splash-pin" cx="120" cy="62" r="5" fill="currentColor" />
          <circle className="splash-pin" cx="55" cy="105" r="3" fill="currentColor" />
          <g className="splash-car" fill="#A7F3D0">
            <animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto" path="M180 10C100 30 140 90 60 100S40 170 10 180" />
            <path d="M-12 2-8-6H8L13 2V10H-12Z" />
            <path d="M-6-6-3-12H4L7-6Z" fill="#14532D" />
            <circle cx="-7" cy="11" r="3" fill="#160F12" />
            <circle cx="8" cy="11" r="3" fill="#160F12" />
          </g>
        </svg>

        <div className="splash-logo-stage pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6" aria-hidden="true">
          <div className="flex flex-col items-center text-center">
            <LogoMark size={92} className="rounded-[26px] shadow-float" />
            <span className="mt-4 text-2xl font-bold tracking-tight text-white">WayWeGo</span>
            <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65">Better journeys. Together.</span>
          </div>
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          <div className="mx-auto flex w-full max-w-md items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
            <div className="flex items-center gap-2.5">
              <span className="splash-logo-header"><LogoMark size={40} className="rounded-xl shadow-card" /></span>
              <span className="text-lg font-bold tracking-tight text-white">WayWeGo</span>
            </div>
            <button type="button" onClick={onComplete} className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/25 bg-black/20 px-3 py-2 text-xs font-medium text-white/85 backdrop-blur-md transition hover:bg-white/15 hover:text-white">Skip</button>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-end px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8">
            <div className="splash-copy">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65" aria-label="Across all seven UAE emirates">
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 backdrop-blur-sm">UAE</span>
                <span className="h-px w-8 bg-white/35" aria-hidden="true" />
                <Icon name="users" size={14} className="text-white/75" />
                <span className="h-px w-8 bg-white/35" aria-hidden="true" />
                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 backdrop-blur-sm">7 emirates</span>
              </div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300">Welcome to WayWeGo</p>
              <h1 className="text-[30px] font-medium leading-[1.18] tracking-[-0.02em] text-white sm:text-[34px]">Better journeys.<br />Together.</h1>
              <p className="mt-3 max-w-[310px] text-sm font-normal leading-relaxed text-white/75">Find a ride, share the road, and make every trip across the UAE a little more connected.</p>
            </div>
            <button type="button" onClick={onComplete} className="splash-button mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#4e1220] shadow-lg transition hover:bg-brand-100">
              Let&apos;s go! <Icon name="forward" size={18} />
            </button>
            <div className="mt-5 h-0.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <div className="splash-progress-bar h-full w-full origin-left rounded-full bg-brand-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

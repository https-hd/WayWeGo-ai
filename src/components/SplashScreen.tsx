import { useEffect, type CSSProperties } from 'react'
import { Icon } from './Icon'
import { LogoMark } from './LogoMark'

const LOGO_DURATION = 2000
const ROUTE_DELAY = LOGO_DURATION
const SEGMENT_DURATION = 900
const PIN_PAUSE = 1000
const ROUTE_DURATION = SEGMENT_DURATION * 3 + PIN_PAUSE * 2
const TOTAL_DURATION = ROUTE_DELAY + ROUTE_DURATION + 300
const ROUTE_PATH = 'M170 15C135 15 155 50 125 65C95 80 130 100 100 110C70 120 100 145 70 150C40 155 65 175 45 180C25 185 35 200 10 195'
const ROUTE_SEGMENTS = [
  { d: 'M170 15C135 15 155 50 125 65C95 80 130 100 100 110', delay: ROUTE_DELAY },
  { d: 'M100 110C70 120 100 145 70 150', delay: ROUTE_DELAY + SEGMENT_DURATION + PIN_PAUSE },
  { d: 'M70 150C40 155 65 175 45 180C25 185 35 200 10 195', delay: ROUTE_DELAY + 2 * (SEGMENT_DURATION + PIN_PAUSE) },
]
const PICKUP_ARRIVAL = ROUTE_DELAY + SEGMENT_DURATION
const DROPOFF_ARRIVAL = ROUTE_DELAY + 2 * SEGMENT_DURATION + PIN_PAUSE
const DESTINATION_ARRIVAL = ROUTE_DELAY + ROUTE_DURATION

const segmentStyle = (delay: number) => ({
  '--splash-segment-delay': `${delay}ms`,
}) as CSSProperties

const stopStyle = (delay: number) => ({
  '--splash-stop-delay': `${delay}ms`,
}) as CSSProperties

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onComplete, reduceMotion ? 900 : TOTAL_DURATION)
    return () => window.clearTimeout(timer)
  }, [onComplete])

  const splashStyle = {
    '--splash-logo-duration': `${LOGO_DURATION}ms`,
    '--splash-route-delay': `${ROUTE_DELAY}ms`,
    '--splash-route-duration': `${ROUTE_DURATION}ms`,
    '--splash-segment-duration': `${SEGMENT_DURATION}ms`,
  } as CSSProperties

  return (
    <div className="splash-screen fixed inset-0 z-[100] overflow-y-auto bg-[#160f12]" style={splashStyle} role="dialog" aria-modal="true" aria-label="WayWeGo welcome">
      <div className="splash-card relative isolate flex h-[100dvh] min-h-[480px] w-full flex-col overflow-hidden bg-[#160f12] text-white">
        <img src="./images/waywego-intro.jpg" alt="A silver car ready for your next shared journey" className="splash-image absolute inset-0 h-full w-full object-cover object-[center_58%]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#160f12]/55 via-[#160f12]/20 to-[#160f12]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-[#160f12] via-[#160f12]/85 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#4e1220]/35 via-transparent to-[#160f12]/25" />
        <svg className="splash-route pointer-events-none absolute left-1/2 top-[14%] h-80 w-80 -translate-x-1/2 text-white/35" viewBox="0 0 200 200" fill="none" role="img" aria-label="Route with pickup and drop-off stops">
          <path className="splash-route-base" d={ROUTE_PATH} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          {ROUTE_SEGMENTS.map((segment, index) => (
            <path
              key={index}
              className="splash-route-progress splash-route-segment"
              d={segment.d}
              pathLength="1"
              stroke="#A7F3D0"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="1"
              strokeDashoffset="1"
              style={segmentStyle(segment.delay)}
            />
          ))}
          <circle className="splash-route-origin" cx="170" cy="15" r="3" fill="#F8F4F3" />
          <g className="splash-route-stop splash-route-pickup" transform="translate(100 110)" style={stopStyle(PICKUP_ARRIVAL)}>
            <path d="M0 0C-2-4-8-8-8-14a8 8 0 1 1 16 0C8-8 2-4 0 0Z" fill="#F8F4F3" />
            <circle cx="0" cy="-14" r="3" fill="#4E1220" />
            <text x="14" y="-11" fill="#F8F4F3" fontSize="7" fontWeight="600" letterSpacing="0.4" paintOrder="stroke" stroke="#160f12" strokeWidth="2" strokeLinejoin="round">Pickup</text>
          </g>
          <g className="splash-route-stop splash-route-dropoff" transform="translate(70 150)" style={stopStyle(DROPOFF_ARRIVAL)}>
            <path d="M0 0C-2-4-8-8-8-14a8 8 0 1 1 16 0C8-8 2-4 0 0Z" fill="#A7F3D0" />
            <circle cx="0" cy="-14" r="3" fill="#4E1220" />
            <text x="-14" y="-11" textAnchor="end" fill="#F8F4F3" fontSize="7" fontWeight="600" letterSpacing="0.4" paintOrder="stroke" stroke="#160f12" strokeWidth="2" strokeLinejoin="round">Drop-off</text>
          </g>
          <circle className="splash-route-stop splash-route-final" cx="10" cy="195" r="4" fill="#A7F3D0" style={stopStyle(DESTINATION_ARRIVAL)} />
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
            <div className="splash-logo-header flex items-center gap-2.5">
              <LogoMark size={40} className="rounded-xl shadow-card" />
              <span className="text-lg font-bold tracking-tight text-white">WayWeGo</span>
            </div>
            <button type="button" onClick={onComplete} className="splash-skip flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/25 bg-black/20 px-3 py-2 text-xs font-medium text-white/85 backdrop-blur-md transition hover:bg-white/15 hover:text-white">Skip</button>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-end px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8">
            <div className="splash-copy">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65" aria-label="Every emirate, one WayWeGo">
                <span className="h-px w-8 bg-white/35" aria-hidden="true" />
                <Icon name="users" size={14} className="text-white/75" />
                <span>Every emirate. One WayWeGo.</span>
              </div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300">Welcome to WayWeGo</p>
              <h1 className="text-[30px] font-medium leading-[1.18] tracking-[-0.02em] text-white sm:text-[34px]">Better journeys.<br />Together.</h1>
              <p className="mt-3 max-w-[310px] text-sm font-normal leading-relaxed text-white/75">Find a ride, share the road, and make every trip across the UAE a little more connected.</p>
            </div>
            <button type="button" onClick={onComplete} className="splash-button mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#4e1220] shadow-lg transition hover:bg-brand-100">
              Let&apos;s go! <Icon name="forward" size={18} />
            </button>
            <div className="mt-5 h-1 overflow-hidden rounded-full bg-gray-400/50" aria-hidden="true">
              <div className="splash-progress-bar h-full w-full origin-left rounded-full bg-emerald-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

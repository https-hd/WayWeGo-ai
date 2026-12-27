import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import type { Place } from '../types'
import { Icon } from './Icon'

type RouteMapProps = { from: Place; to: Place }

function coordinate(place: Place) {
  return `${place.ll.lat},${place.ll.lng}`
}

export function googleDirectionsEmbedUrl(from: Place, to: Place) {
  const params = new URLSearchParams({
    saddr: coordinate(from),
    daddr: coordinate(to),
    dirflg: 'd',
    t: 'm',
    output: 'embed',
  })
  return `https://maps.google.com/maps?${params.toString()}`
}

function googleDirectionsUrl(from: Place, to: Place) {
  const params = new URLSearchParams({
    api: '1',
    origin: coordinate(from),
    destination: coordinate(to),
    travelmode: 'driving',
  })
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function GoogleRouteMap({ from, to, onUseFallback }: RouteMapProps & { onUseFallback: () => void }) {
  const [loaded, setLoaded] = useState(false)
  const loadedRef = useRef(false)
  const embedUrl = googleDirectionsEmbedUrl(from, to)
  const directionsUrl = googleDirectionsUrl(from, to)
  const shortFrom = from.name.length > 22 ? `${from.name.slice(0, 21)}…` : from.name
  const shortTo = to.name.length > 22 ? `${to.name.slice(0, 21)}…` : to.name

  useEffect(() => {
    loadedRef.current = false
    setLoaded(false)
    const timer = window.setTimeout(() => {
      if (!loadedRef.current) onUseFallback()
    }, 10000)
    return () => window.clearTimeout(timer)
  }, [embedUrl, onUseFallback])

  const handleLoad = (event: SyntheticEvent<HTMLIFrameElement>) => {
    const iframe = event.currentTarget
    try {
      const href = iframe.contentWindow?.location.href || ''
      const errorText = iframe.contentDocument?.body?.textContent?.toLowerCase() || ''
      if (href.startsWith('chrome-error://') || href === 'about:blank' || /403|access denied|refused to connect|cannot load google maps/.test(errorText)) {
        onUseFallback()
        return
      }
    } catch {
      // A successfully loaded cross-origin Google map cannot be inspected.
    }
    loadedRef.current = true
    setLoaded(true)
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#dfe8e2] bg-white shadow-card">
      <div className="relative h-64 overflow-hidden bg-[#edf2ee]">
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#edf2ee]/85 px-6 text-center" role="status" aria-live="polite">
            <div className="rounded-2xl bg-white/90 px-4 py-3 text-xs font-medium text-brand-800 shadow-card">Loading Google route…</div>
          </div>
        )}
        <iframe
          key={embedUrl}
          src={embedUrl}
          title={`Google Maps driving route from ${from.name} to ${to.name}`}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={handleLoad}
          onError={onUseFallback}
        />
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-2.5 py-1.5 text-[10px] font-semibold text-brand-800 shadow-card backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />Google route
        </div>
      </div>
      <div className="border-t border-[#e7ede6] bg-white px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon name="car" size={14} /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-ink-900">{shortFrom} <span className="text-brand-500">→</span> {shortTo}</p>
            <p className="mt-0.5 text-[9px] text-gray-500">Driving route · pan and zoom inside Google Maps</p>
          </div>
          <span className="shrink-0 rounded-full bg-lime-100 px-2 py-1 text-[9px] font-bold text-brand-800">Route</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
          <a href={directionsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-700 underline underline-offset-2">
            Open in Google Maps <Icon name="forward" size={12} />
          </a>
          <button type="button" onClick={onUseFallback} className="font-semibold text-gray-500 underline underline-offset-2 hover:text-brand-700">Use interactive route map</button>
        </div>
      </div>
    </div>
  )
}

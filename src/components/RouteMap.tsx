import { useCallback, useEffect, useRef, useState } from 'react'
import type { GridLayer, Map as LeafletMap, TileLayer } from 'leaflet'
import type { Place } from '../types'
import { Icon } from './Icon'
import { GoogleRouteMap } from './GoogleRouteMap'

type LeafletModule = typeof import('leaflet')
type MapStatus = 'loading' | 'ready' | 'error'
type TileStatus = 'loading' | 'online' | 'offline'
type LatLngTuple = [number, number]

const TILE_SIZE = 256
const routeColor = '#216B4B'

// A small, geographically positioned vector map keeps the ride map useful when
// a network or content filter blocks OpenStreetMap tiles. OSM is still the
// primary tile layer within the Leaflet fallback and is used whenever it is available.
const water: LatLngTuple[] = [
  [25.55, 54.96], [25.55, 55.105], [25.43, 55.105], [25.34, 55.12],
  [25.25, 55.105], [25.16, 55.115], [25.07, 55.10], [24.94, 55.10],
  [24.94, 54.96],
]

const majorRoads: LatLngTuple[][] = [
  [[25.25, 55.31], [25.21, 55.27], [25.16, 55.22], [25.096, 55.178]],
  [[25.333, 55.421], [25.29, 55.38], [25.23, 55.32], [25.16, 55.25], [25.096, 55.178]],
  [[25.0805, 55.1403], [25.084, 55.158], [25.096, 55.178]],
  [[25.0655, 55.154], [25.079, 55.161], [25.096, 55.178]],
  [[25.39, 55.48], [25.32, 55.42], [25.25, 55.34], [25.18, 55.25], [25.10, 55.15]],
  [[25.20, 55.47], [25.20, 55.36], [25.18, 55.25], [25.13, 55.16], [25.08, 55.10]],
  [[25.34, 55.16], [25.28, 55.22], [25.22, 55.29], [25.16, 55.37], [25.12, 55.45]],
]

const placeLabels: { name: string; at: LatLngTuple; city?: boolean }[] = [
  { name: 'Dubai', at: [25.20, 55.27], city: true },
  { name: 'Sharjah', at: [25.35, 55.40], city: true },
  { name: 'Abu Dhabi', at: [24.4667, 54.3667], city: true },
  { name: 'Al Ain', at: [24.1302, 55.8023], city: true },
  { name: 'Ajman', at: [25.4052, 55.5136], city: true },
  { name: 'Ras Al Khaimah', at: [25.7895, 55.9432], city: true },
  { name: 'Umm Al Quwain', at: [25.5947, 55.5549], city: true },
  { name: 'Fujairah', at: [25.1288, 56.3265], city: true },
  { name: 'Dubai Marina', at: [25.0805, 55.1403] },
  { name: 'Dubai Internet City', at: [25.096, 55.178] },
  { name: 'Al Nahda', at: [25.25, 55.31] },
  { name: 'Al Qusais', at: [25.333, 55.421] },
  { name: 'JLT', at: [25.0655, 55.154] },
]

const overviewLabels = new Set(['Abu Dhabi', 'Dubai', 'Al Ain', 'Fujairah'])

function project(lat: number, lng: number, zoom: number): [number, number] {
  const scale = TILE_SIZE * 2 ** zoom
  const sin = Math.sin((lat * Math.PI) / 180)
  return [
    ((lng + 180) / 360) * scale,
    (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  ]
}

function makeOfflineTile(coords: { x: number; y: number; z: number }, tileSize: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = tileSize
  canvas.height = tileSize
  const context = canvas.getContext('2d')
  if (!context) return canvas

  const originX = coords.x * tileSize
  const originY = coords.y * tileSize
  const point = ([lat, lng]: LatLngTuple): [number, number] => {
    const [x, y] = project(lat, lng, coords.z)
    return [x - originX, y - originY]
  }
  const path = (points: LatLngTuple[]) => {
    context.beginPath()
    points.forEach((item, index) => {
      const [x, y] = point(item)
      if (index === 0) context.moveTo(x, y)
      else context.lineTo(x, y)
    })
  }
  const line = (points: LatLngTuple[], color: string, width: number) => {
    path(points)
    context.strokeStyle = color
    context.lineWidth = width
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.stroke()
  }

  const worldTiles = 2 ** coords.z
  const left = (coords.x / worldTiles) * 360 - 180
  const right = ((coords.x + 1) / worldTiles) * 360 - 180
  const latitudeAt = (y: number) => {
    const n = Math.PI - (2 * Math.PI * y) / worldTiles
    return (Math.atan(Math.sinh(n)) * 180) / Math.PI
  }
  const north = latitudeAt(coords.y)
  const south = latitudeAt(coords.y + 1)

  context.fillStyle = '#edf3ed'
  context.fillRect(0, 0, tileSize, tileSize)

  // Keep the coastal detail local to the Dubai/Sharjah area; the wider UAE
  // grid below remains useful for routes in the other emirates.
  if (right >= 54.9 && left <= 55.6 && north >= 24.8 && south <= 25.7) {
    path(water)
    context.closePath()
    context.fillStyle = '#d8edf1'
    context.fill()
    line(water.slice(1, 8), '#b9dce5', 1.5)
  }

  // Project a UAE-wide grid into each tile. The step adapts to zoom so the
  // offline preview stays useful without drawing hundreds of lines per tile.
  const gridStep = coords.z >= 12 ? 0.04 : coords.z >= 9 ? 0.1 : coords.z >= 6 ? 0.25 : 0.5
  const minLng = Math.max(51.5, Math.ceil(left / gridStep) * gridStep)
  const maxLng = Math.min(56.5, right)
  for (let lng = minLng; lng <= maxLng; lng += gridStep) {
    line([[south, lng], [north, lng]], '#ffffff', 1.5)
  }
  const minLat = Math.max(22.5, Math.ceil(south / gridStep) * gridStep)
  const maxLat = Math.min(26.2, north)
  for (let lat = minLat; lat <= maxLat; lat += gridStep) {
    line([[lat, left], [lat, right]], '#ffffff', 1.5)
  }
  majorRoads.forEach((road) => {
    line(road, '#cbd7ce', 6)
    line(road, '#ffffff', 3.5)
  })

  placeLabels.forEach(({ name, at, city }) => {
    if (coords.z < 9 && city && !overviewLabels.has(name)) return
    if (coords.z < 11 && !city) return
    const [x, y] = point(at)
    if (x < -80 || x > tileSize + 80 || y < -20 || y > tileSize + 20) return
    context.font = `${city ? '700 14px' : '600 10px'} system-ui, sans-serif`
    context.textAlign = 'center'
    context.lineWidth = 3
    context.strokeStyle = 'rgba(255,255,255,0.9)'
    context.strokeText(name, x, y)
    context.fillStyle = city ? '#456257' : '#687a70'
    context.fillText(name, x, y)
  })

  return canvas
}

function addOfflineLayer(L: LeafletModule, map: LeafletMap): GridLayer {
  const layer = L.gridLayer({ tileSize: TILE_SIZE, minZoom: 3, maxZoom: 19 })
  // Leaflet exposes this hook at runtime; its @types declaration marks it protected.
  Object.assign(layer, {
    createTile: (coords: { x: number; y: number; z: number }) => makeOfflineTile(coords, TILE_SIZE),
  })
  layer.addTo(map)
  return layer
}

function LeafletRouteMap({ from, to }: { from: Place; to: Place }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const tileLayerRef = useRef<TileLayer | null>(null)
  const tileErrorRef = useRef(false)
  const [status, setStatus] = useState<MapStatus>('loading')
  const [tileStatus, setTileStatus] = useState<TileStatus>('loading')
  const shortFrom = from.name.length > 22 ? `${from.name.slice(0, 21)}…` : from.name
  const shortTo = to.name.length > 22 ? `${to.name.slice(0, 21)}…` : to.name

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let disposed = false
    let map: LeafletMap | null = null
    let frame = 0
    let resizeObserver: ResizeObserver | null = null
    tileErrorRef.current = false
    const start: LatLngTuple = [from.ll.lat, from.ll.lng]
    const end: LatLngTuple = [to.ll.lat, to.ll.lng]
    setStatus('loading')
    setTileStatus('loading')

    const initialise = async () => {
      try {
        const imported = await import('leaflet')
        const L = (imported as unknown as { default?: LeafletModule }).default ?? imported
        if (disposed || !containerRef.current) return

        map = L.map(container, {
          zoomControl: false,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          touchZoom: true,
          dragging: true,
          keyboard: true,
          preferCanvas: true,
          minZoom: 3,
          maxZoom: 19,
        })
        mapRef.current = map
        addOfflineLayer(L, map)

        const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
        })
        tileLayerRef.current = tiles
        tiles.on('tileerror', () => {
          tileErrorRef.current = true
          if (!disposed) setTileStatus('offline')
        })
        tiles.on('load', () => {
          if (!disposed && !tileErrorRef.current) setTileStatus('online')
        })
        tiles.addTo(map)

        const route: LatLngTuple[] = [start, end]
        L.polyline(route, { color: '#ffffff', weight: 9, opacity: 0.9, lineCap: 'round' }).addTo(map)
        L.polyline(route, { color: routeColor, weight: 4, opacity: 0.95, lineCap: 'round' }).addTo(map)
        L.circleMarker(start, { radius: 9, color: '#ffffff', weight: 3, fillColor: routeColor, fillOpacity: 1 })
          .addTo(map)
          .bindTooltip(`Pickup: ${from.name}`, { direction: 'top', offset: [0, -8] })
        L.circleMarker(end, { radius: 10, color: '#ffffff', weight: 3, fillColor: '#174C3C', fillOpacity: 1 })
          .addTo(map)
          .bindTooltip(`Destination: ${to.name}`, { direction: 'top', offset: [0, -8] })
        const midpoint: LatLngTuple = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]
        L.circleMarker(midpoint, { radius: 7, color: '#ffffff', weight: 3, fillColor: '#C8F169', fillOpacity: 1 })
          .addTo(map)
          .bindTooltip('Carpool route', { direction: 'top', offset: [0, -8] })

        const fitRoute = () => map?.fitBounds(L.latLngBounds(route), { paddingTopLeft: [42, 42], paddingBottomRight: [72, 42], maxZoom: 14 })
        fitRoute()
        frame = window.requestAnimationFrame(() => {
          map?.invalidateSize()
          fitRoute()
        })
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => map?.invalidateSize())
          resizeObserver.observe(container)
        }
        setStatus('ready')
      } catch {
        if (!disposed) setStatus('error')
      }
    }

    void initialise()
    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      resizeObserver?.disconnect()
      map?.remove()
      mapRef.current = null
      tileLayerRef.current = null
    }
  }, [from, to])

  const fitRoute = () => {
    mapRef.current?.fitBounds(
      [[from.ll.lat, from.ll.lng], [to.ll.lat, to.ll.lng]],
      { paddingTopLeft: [42, 42], paddingBottomRight: [72, 42], maxZoom: 14 },
    )
  }
  const retryTiles = () => {
    tileErrorRef.current = false
    setTileStatus('loading')
    tileLayerRef.current?.redraw()
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#dfe8e2] bg-white shadow-card">
      <div className="relative h-64 overflow-hidden bg-[#edf2ee]">
        <div ref={containerRef} className="absolute inset-0" role="region" aria-label={`Interactive map from ${from.name} to ${to.name}`} />

        {status !== 'ready' && (
          <div className="pointer-events-none absolute inset-0 z-[700] flex items-center justify-center bg-[#edf2ee]/85 px-6 text-center" role="status" aria-live="polite">
            <div className="rounded-2xl bg-white/90 px-4 py-3 text-xs font-medium text-brand-800 shadow-card">
              {status === 'error' ? 'Map unavailable. Check your connection and reload.' : 'Loading interactive map…'}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute left-3 top-3 z-[700] flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-2.5 py-1.5 text-[10px] font-semibold text-brand-800 shadow-card backdrop-blur">
          <span className={`h-1.5 w-1.5 rounded-full ${tileStatus === 'offline' ? 'bg-amber-500' : 'bg-brand-600'}`} />
          {tileStatus === 'offline' ? 'Offline map preview' : 'Route map'}
        </div>
        {tileStatus === 'offline' && (
          <button type="button" onClick={retryTiles} className="absolute left-3 top-11 z-[800] rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-brand-800 shadow-card" aria-label="Retry map tiles">Retry tiles</button>
        )}
        <div className="absolute right-3 top-1/2 z-[800] flex -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-[#dfe8e2] bg-white/95 shadow-card">
          <button type="button" onClick={() => mapRef.current?.zoomIn()} disabled={status !== 'ready'} className="flex h-9 w-9 items-center justify-center text-brand-800 transition hover:bg-brand-50 disabled:opacity-40" aria-label="Zoom in" title="Zoom in"><Icon name="plus" size={16} /></button>
          <div className="h-px bg-[#e7ede6]" />
          <button type="button" onClick={() => mapRef.current?.zoomOut()} disabled={status !== 'ready'} className="flex h-9 w-9 items-center justify-center text-brand-800 transition hover:bg-brand-50 disabled:opacity-40" aria-label="Zoom out" title="Zoom out"><span aria-hidden="true" className="text-lg leading-none">−</span></button>
          <div className="h-px bg-[#e7ede6]" />
          <button type="button" onClick={fitRoute} disabled={status !== 'ready'} className="flex h-9 w-9 items-center justify-center text-brand-800 transition hover:bg-brand-50 disabled:opacity-40" aria-label="Reset map view" title="Reset map view"><Icon name="locate" size={16} /></button>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-[#e7ede6] bg-white px-3 py-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon name="car" size={14} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-ink-900">{shortFrom} <span className="text-brand-500">→</span> {shortTo}</p>
          <p className="mt-0.5 text-[9px] text-gray-500">Drag to pan · pinch or +/− to zoom</p>
        </div>
        <span className="shrink-0 rounded-full bg-lime-100 px-2 py-1 text-[9px] font-bold text-brand-800">Route</span>
      </div>
    </div>
  )
}

export function RouteMap({ from, to }: { from: Place; to: Place }) {
  const routeKey = `${from.id}:${to.id}`
  const [fallbackRoute, setFallbackRoute] = useState<string | null>(null)
  const showFallback = useCallback(() => setFallbackRoute(routeKey), [routeKey])

  if (fallbackRoute === routeKey) return <LeafletRouteMap from={from} to={to} />
  return <GoogleRouteMap from={from} to={to} onUseFallback={showFallback} />
}

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Icon } from './Icon'

export function QRCodeImage({ value, size = 190 }: { value: string; size?: number }) {
  const [source, setSource] = useState('')
  useEffect(() => {
    let active = true
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      color: { dark: '#174C3C', light: '#ffffff' },
    })
      .then((url) => active && setSource(url))
      .catch(() => active && setSource(''))
    return () => {
      active = false
    }
  }, [value, size])
  if (!source) return <div className="flex h-44 w-44 items-center justify-center text-sm text-gray-500">Preparing QR…</div>
  return <img src={source} width={size} height={size} alt="Ride boarding QR code" className="rounded-lg" />
}

export function QRScanner({ onResult, onClose }: { onResult: (value: string) => void; onClose: () => void }) {
  const [error, setError] = useState('')
  const callback = useRef(onResult)
  callback.current = onResult

  useEffect(() => {
    let scanner: import('html5-qrcode').Html5Qrcode | null = null
    let disposed = false
    const start = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode')
        if (disposed) return
        scanner = new Html5Qrcode('waywego-qr-reader')
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (text) => {
            callback.current(text)
            if (scanner) {
              scanner.stop().then(() => scanner?.clear()).catch(() => undefined)
            }
          },
          () => undefined,
        )
      } catch {
        if (!disposed) setError('Camera is unavailable. Allow camera access or enter the code manually below.')
      }
    }
    void start()
    return () => {
      disposed = true
      if (scanner) scanner.stop().then(() => scanner?.clear()).catch(() => undefined)
    }
  }, [])

  return (
    <div className="rounded-3xl border border-[#e3ebe3] bg-white p-3 shadow-card">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-ink-800">Scan rider QR</p>
        <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close scanner">
          <Icon name="close" size={18} />
        </button>
      </div>
      <div id="waywego-qr-reader" className="min-h-52 overflow-hidden rounded-2xl bg-brand-50" />
      {error && <p className="mt-2 text-xs leading-relaxed text-amber-700">{error}</p>}
    </div>
  )
}

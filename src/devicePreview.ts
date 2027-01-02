export type DevicePreview = 'default' | 'iphone16'

const STORAGE_KEY = 'waywego-device-preview'

function isDevicePreview(value: string | null): value is DevicePreview {
  return value === 'default' || value === 'iphone16'
}

export function getDevicePreview(): DevicePreview {
  if (typeof window === 'undefined') return 'default'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (isDevicePreview(saved)) return saved
  } catch {
    // The default canvas still works when storage is unavailable.
  }
  return 'default'
}

function applyDevicePreview(preview: DevicePreview) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.devicePreview = preview
  }
}

export function initDevicePreview() {
  applyDevicePreview(getDevicePreview())
}

export function setDevicePreview(preview: DevicePreview) {
  applyDevicePreview(preview)
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, preview)
    } catch {
      // Keep the in-memory selection when storage is unavailable.
    }
  }
}

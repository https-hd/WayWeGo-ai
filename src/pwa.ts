export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

type InstallSnapshot = { canPrompt: boolean; installed: boolean }
type Listener = () => void

const listeners = new Set<Listener>()
let deferredPrompt: BeforeInstallPromptEvent | null = null
let installed = false
let initialized = false

const browserAvailable = () => typeof window !== 'undefined' && typeof navigator !== 'undefined'

function notify() {
  listeners.forEach((listener) => listener())
}

export function getInstallSnapshot(): InstallSnapshot {
  if (!browserAvailable()) return { canPrompt: false, installed: false }
  const nativeNavigator = navigator as Navigator & { standalone?: boolean }
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || nativeNavigator.standalone === true
  return { canPrompt: Boolean(deferredPrompt), installed: installed || standalone }
}

export function subscribeToInstallChanges(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export async function promptForInstall(): Promise<'accepted' | 'dismissed' | 'unavailable' | 'error'> {
  if (!deferredPrompt) return 'unavailable'
  const prompt = deferredPrompt
  try {
    await prompt.prompt()
    const choice = await prompt.userChoice
    if (deferredPrompt === prompt) deferredPrompt = null
    if (choice.outcome === 'accepted') installed = true
    notify()
    return choice.outcome
  } catch {
    if (deferredPrompt === prompt) deferredPrompt = null
    notify()
    return 'error'
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return
  // The manifest lives beside the deployed app, including GitHub Pages project
  // sites. Using it as the base avoids assuming a root-level deployment.
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
  const base = new URL('./', manifest?.href || window.location.href)
  const worker = new URL('sw.js', base)
  void navigator.serviceWorker.register(worker, { scope: base.pathname }).catch(() => {
    // Installation help remains available if a browser blocks service workers.
  })
}

export function initPwa() {
  if (!browserAvailable() || initialized) return
  initialized = true
  const nativeNavigator = navigator as Navigator & { standalone?: boolean }
  installed = installed || window.matchMedia?.('(display-mode: standalone)').matches || nativeNavigator.standalone === true

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    installed = true
    notify()
  })

  if (import.meta.env?.PROD && 'serviceWorker' in navigator) {
    if (document.readyState === 'complete') registerServiceWorker()
    else window.addEventListener('load', registerServiceWorker, { once: true })
  }
}

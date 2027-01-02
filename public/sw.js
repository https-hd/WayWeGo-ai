/* WayWeGo app-shell service worker. External map tiles are never cached here. */
const CACHE_NAME = 'waywego-shell-v38'
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/waywego-logo-mark.svg',
  './icons/waywego-icon-192.png',
  './icons/waywego-icon-512.png',
  './icons/waywego-icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './images/waywego-profile-jen.jpg',
  './images/waywego-intro.jpg',
  './images/waywego-home-bmw-friends-final.jpg',
  './images/waywego-hero.jpg',
  './images/iphone-16-frame.png',
]

async function precacheAppShell() {
  const cache = await caches.open(CACHE_NAME)
  await cache.addAll(APP_SHELL)

  const scope = new URL('./', self.registration.scope)
  const indexUrl = new URL('index.html', scope)
  const indexResponse = await fetch(indexUrl, { cache: 'reload' })
  if (!indexResponse.ok) throw new Error('Could not precache the app shell')
  const html = await indexResponse.clone().text()
  await cache.put(indexUrl, indexResponse)

  const queue = []
  const seen = new Set()
  const addUrl = (value, base) => {
    try {
      const url = new URL(value, base)
      if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js') || seen.has(url.href)) return
      seen.add(url.href)
      queue.push(url)
    } catch {
      // Ignore non-URL and data URLs in the HTML.
    }
  }

  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) addUrl(match[1], indexUrl)

  // Vite emits hashed entry assets and dynamic chunks (including Leaflet).
  // Follow those imports so the installed app can also open offline.
  while (queue.length) {
    const url = queue.shift()
    try {
      const response = await fetch(url, { cache: 'reload' })
      if (!response.ok) continue
      await cache.put(url, response.clone())
      if (!url.pathname.endsWith('.js')) continue
      const javascript = await response.text()
      for (const match of javascript.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) {
        addUrl(match[1], url)
      }
    } catch {
      // A missing optional chunk should not prevent the rest of the shell from
      // being installed; normal network fetches will retry it next time.
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheAppShell().then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('waywego-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(new URL('index.html', self.registration.scope), copy))
          }
          return response
        })
        .catch(() => caches.match(new URL('index.html', self.registration.scope).href).then((cached) => cached || caches.match(new URL('./', self.registration.scope).href))),
    )
    return
  }

  event.respondWith(
    caches.match(url.href, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
        }
        return response
      })
    }),
  )
})

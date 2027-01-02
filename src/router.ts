import { useEffect, useState } from 'react'

export const navigate = (to: string): void => {
  const next = `#${to.startsWith('/') ? to : `/${to}`}`
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = next
  }
  const mockup = document.querySelector<HTMLElement>('.iphone-16-app')
  if (mockup && mockup.clientHeight > 0) {
    mockup.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

export const useRoute = (): { path: string; query: URLSearchParams } => {
  const [hash, setHash] = useState(() => window.location.hash || '#/')
  useEffect(() => {
    const update = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const raw = hash.replace(/^#/, '') || '/'
  const [path, query = ''] = raw.split('?')
  return { path, query: new URLSearchParams(query) }
}

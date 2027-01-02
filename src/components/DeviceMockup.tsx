import { useEffect, useRef, type ReactNode } from 'react'

const LOGICAL_IPHONE_WIDTH = 393

export function DeviceMockup({ children }: { children: ReactNode }) {
  const screenRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const screen = screenRef.current
    const viewport = viewportRef.current
    if (!screen || !viewport) return

    const fitApp = () => {
      const width = screen.clientWidth
      const height = screen.clientHeight
      // display:contents is used for the native mobile layout.
      if (!width || !height || getComputedStyle(screen).display === 'contents') return
      const scale = width / LOGICAL_IPHONE_WIDTH
      viewport.style.setProperty('--iphone-scale', String(scale))
      viewport.style.height = `${height / scale}px`
    }

    fitApp()
    const observer = new ResizeObserver(fitApp)
    observer.observe(screen)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="device-mockup-stage">
      <div className="iphone-16-mockup">
        <div className="iphone-16-screen" ref={screenRef}>
          <div className="iphone-16-app-viewport" ref={viewportRef}>
            <div className="iphone-16-safe-area" aria-hidden="true" />
            <div className="iphone-16-app">{children}</div>
          </div>
        </div>
        <img
          className="iphone-16-frame"
          src="./images/iphone-16-frame.png"
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      </div>
    </div>
  )
}

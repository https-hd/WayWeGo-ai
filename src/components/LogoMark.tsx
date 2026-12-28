const ROUTE_PATH = 'M83.2 96L148 240Q155.2 272 169.6 288Q184 304 198.4 288L241.6 192Q256 160 270.4 192L313.6 288Q328 304 342.4 288Q356.8 272 364 240L428.8 96'
const COVERED_PATH = 'M83.2 96L148 240Q155.2 272 169.6 288Q184 304 198.4 288L241.6 192Q256 160 270.4 192'

export function LogoMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <img
      src="./icons/waywego-logo-mark.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      draggable={false}
    />
  )
}

export function SplashLogoMark({ size = 112, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 splash-logo-mark ${className}`}
    >
      <defs>
        <linearGradient id="splash-covered-route" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#761F31" />
          <stop offset="1" stopColor="#AD4555" />
        </linearGradient>
      </defs>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path className="logo-casing" d={ROUTE_PATH} stroke="#160F12" strokeWidth="34" />
        <path className="logo-route-mint" d={ROUTE_PATH} stroke="#34D399" strokeWidth="22" pathLength={1} />
        <path className="logo-route-covered" d={COVERED_PATH} stroke="url(#splash-covered-route)" strokeWidth="22" pathLength={1} />
      </g>
      <g className="logo-start-node">
        <circle cx="83.2" cy="96" r="24" fill="#F8F4F3" />
        <circle cx="83.2" cy="96" r="16" fill="#8F2C3E" />
        <circle cx="83.2" cy="96" r="6" fill="#F8F4F3" />
      </g>
      <g className="logo-route-node">
        <circle cx="364" cy="240" r="34" fill="#160F12" />
        <circle cx="364" cy="240" r="27" fill="#A7F3D0" />
        <circle cx="364" cy="240" r="10" fill="#160F12" />
      </g>
    </svg>
  )
}

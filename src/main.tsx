import { createRoot } from 'react-dom/client'
import App from './App'
import { initPwa } from './pwa'
import { initTheme } from './theme'
import { initDevicePreview } from './devicePreview'
import './index.css'
import 'leaflet/dist/leaflet.css'

initDevicePreview()
initTheme()
initPwa()

createRoot(document.getElementById('root')!).render(<App />)

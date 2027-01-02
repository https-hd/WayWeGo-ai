import { createRoot } from 'react-dom/client'
import App from './App'
import { DeviceMockup } from './components/DeviceMockup'
import { initPwa } from './pwa'
import { initTheme } from './theme'
import './index.css'
import 'leaflet/dist/leaflet.css'

initTheme()
initPwa()

createRoot(document.getElementById('root')!).render(
  <DeviceMockup>
    <App />
  </DeviceMockup>,
)

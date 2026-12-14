import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-tamil'
import './styles.css'
import './styles-dark.css'
import './styles-dark-extra.css'
import App from './App.jsx'
import CloudGate from './components/CloudGate.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CloudGate>
      <App />
    </CloudGate>
  </StrictMode>,
)

// Installable app + offline use (production build only).
try { sessionStorage.removeItem('astro.retry') } catch { /* private mode */ }
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

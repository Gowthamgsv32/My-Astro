import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-tamil'
import './styles.css'
import './styles-pro.css'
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

// Smooth scrolling: pause the decorative looping animations while the page (or a popup) scrolls.
{
  let t
  const root = document.documentElement
  window.addEventListener('scroll', () => {
    if (!root.classList.contains('scrolling')) root.classList.add('scrolling')
    clearTimeout(t)
    t = setTimeout(() => root.classList.remove('scrolling'), 180)
  }, { capture: true, passive: true })
}

// Installable app + offline use (production build only).
try { sessionStorage.removeItem('astro.retry') } catch { /* private mode */ }
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

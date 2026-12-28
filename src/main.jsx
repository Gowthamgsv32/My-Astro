import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-tamil'
import './styles.css'
import './styles-pro.css'
import './styles-promax.css'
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

// Scroll helpers. Only a cheap class on <html> (no `*` selector) so toggling it never restyles the whole page:
// `scroll-down` hides the floating buttons while reading downwards, they return on the first upward move.
{
  const root = document.documentElement
  const last = new WeakMap()
  let down = false, raf = 0, target = null
  const tick = () => {
    raf = 0
    const el = target === document ? document.scrollingElement : target
    if (!el) return
    const y = el.scrollTop, prev = last.get(el) ?? y
    last.set(el, y)
    const d = y - prev
    const next = y < 120 ? false : d > 6 ? true : d < -6 ? false : down
    if (next !== down) { down = next; root.classList.toggle('scroll-down', down) }
  }
  window.addEventListener('scroll', (e) => {
    target = e.target
    if (!raf) raf = requestAnimationFrame(tick)
  }, { capture: true, passive: true })
}

// Installable app + offline use (production build only).
try { sessionStorage.removeItem('astro.retry') } catch { /* private mode */ }
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}

// After a new release the old page may ask for code files that no longer exist: reload once.
window.addEventListener('vite:preloadError', (e) => {
  if (sessionStorage.getItem('astro.reloaded')) return
  sessionStorage.setItem('astro.reloaded', '1')
  e.preventDefault()
  location.reload()
})
window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('astro.reloaded'), 10000))

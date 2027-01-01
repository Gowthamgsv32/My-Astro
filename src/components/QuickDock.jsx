import { useEffect, useState } from 'react'
import { goSection } from '../lib/nav.js'

// 📱 Phone-only bottom dock on the result screen: the most-used places one thumb-tap away.
// Shows after scrolling past the hero; hidden while a section popup is open (it has its own dock).
const ITEMS = [
  ['clock', '🕉️', 'கடிகாரம்'],
  ['sec-quick', '⚡', 'பலன்'],
  ['sec-dasa', '🪐', 'தசை'],
  ['sec-qbank', '❓', 'கேள்வி'],
  ['all', '☰', 'எல்லாம்'],
]
const scrollTo = (el) => el?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export default function QuickDock({ open }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 420)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const visible = show && !open
  useEffect(() => {
    document.body.classList.toggle('has-qdock', visible)
    return () => document.body.classList.remove('has-qdock')
  }, [visible])
  const go = (id) => {
    if (id === 'clock') return scrollTo(document.getElementById('life-clock'))
    if (id === 'all') return scrollTo(document.querySelector('.sec-tiles-wrap') || document.querySelector('.sec-stack'))
    goSection(id)
  }
  return (
    <nav className={`qdock${visible ? ' show' : ''}`} aria-label="விரைவு வழி" aria-hidden={!visible}>
      {ITEMS.map(([id, ic, label]) => (
        <button key={id} type="button" onClick={() => go(id)} tabIndex={visible ? 0 : -1}>
          <span aria-hidden="true">{ic}</span><small>{label}</small>
        </button>
      ))}
    </nav>
  )
}

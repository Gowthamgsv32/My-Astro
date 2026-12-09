import { useState } from 'react'
import { manualChart, names, planets } from '../lib/astro.js'
import { SignOptions } from './options.jsx'

export default function ManualEntry({ onChart, notify }) {
  const [asc, setAsc] = useState('0')
  const [signsByPlanet, setSignsByPlanet] = useState(() => Object.fromEntries(planets.map((p) => [p, '0'])))

  const useManual = () => {
    try {
      onChart(manualChart(asc, signsByPlanet))
      notify('Manual chart ready')
    } catch (e) {
      notify(e.message, true)
    }
  }

  return (
    <article>
      <h2>Manual Planet Entry</h2>
      <label>லக்ன ராசி<select value={asc} onChange={(e) => setAsc(e.target.value)}><SignOptions /></select></label>
      <div className="manual">
        {planets.map((p) => (
          <label key={p}>{names[p]}
            <select value={signsByPlanet[p]} onChange={(e) => setSignsByPlanet((s) => ({ ...s, [p]: e.target.value }))}><SignOptions /></select>
          </label>
        ))}
      </div>
      <button className="primary" onClick={useManual}>Use Manual Chart</button>
    </article>
  )
}

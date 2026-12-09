import { useEffect, useMemo, useState } from 'react'
import './App.css'

const PLANETS = [
  { name: 'Mercury', color: '#b9b2a8', dist: '0.39 AU', fact: 'The smallest planet; a year lasts just 88 Earth days.' },
  { name: 'Venus', color: '#e8c38a', dist: '0.72 AU', fact: 'The hottest planet, wrapped in thick clouds of sulfuric acid.' },
  { name: 'Earth', color: '#4f9bff', dist: '1.00 AU', fact: 'The only world known to host life — so far.' },
  { name: 'Mars', color: '#e2603f', dist: '1.52 AU', fact: 'Home to Olympus Mons, the tallest volcano in the solar system.' },
  { name: 'Jupiter', color: '#d9a066', dist: '5.20 AU', fact: 'Its Great Red Spot is a storm larger than Earth.' },
  { name: 'Saturn', color: '#f1d79b', dist: '9.58 AU', fact: 'Its rings are mostly ice, some pieces as big as houses.' },
  { name: 'Uranus', color: '#8fe3e8', dist: '19.2 AU', fact: 'It rolls around the Sun on its side, tilted 98°.' },
  { name: 'Neptune', color: '#4f6bff', dist: '30.1 AU', fact: 'Winds here reach over 2,000 km/h — the fastest known.' },
]

function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2 + 0.5,
        d: `${Math.random() * 3 + 1.5}s`,
      })),
    [],
  )
  return (
    <div className="sky" aria-hidden="true">
      {stars.map((s) => (
        <span
          key={s.id}
          className="star"
          style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size, '--d': s.d }}
        />
      ))}
    </div>
  )
}

export default function App() {
  const [now, setNow] = useState(new Date())
  const [active, setActive] = useState(null)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <>
      <Stars />
      <div className="wrap">
        <header>
          <div className="logo">✦ My<span>Astro</span></div>
        </header>

        <section className="hero">
          <h1>Explore the cosmos</h1>
          <p>A tour of the eight planets of our solar system. Tap a planet to learn something new.</p>
          <div className="clock">
            {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            {' · '}
            {now.toLocaleTimeString()}
          </div>
        </section>

        <section className="grid">
          {PLANETS.map((p) => (
            <button
              key={p.name}
              className={`card${active === p.name ? ' active' : ''}`}
              onClick={() => setActive(active === p.name ? null : p.name)}
            >
              <div className="dot" style={{ background: `radial-gradient(circle at 30% 30%, #fff8, ${p.color} 45%)` }} />
              <h3>{p.name}</h3>
              <small>{p.dist} from the Sun</small>
              {active === p.name && <p>{p.fact}</p>}
            </button>
          ))}
        </section>

        <footer>Built with React + Vite · My Astro</footer>
      </div>
    </>
  )
}

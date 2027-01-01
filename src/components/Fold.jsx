import { useState } from 'react'

// <details> whose content mounts only once it is opened (heavy cards stay idle until asked for).
export default function Fold({ summary, children, className = 'scard-wrap', id }) {
  const [seen, setSeen] = useState(false)
  return (
    <details className={className} id={id} onToggle={(e) => { if (e.currentTarget.open) setSeen(true) }}>
      <summary>{summary}</summary>
      {seen && children}
    </details>
  )
}

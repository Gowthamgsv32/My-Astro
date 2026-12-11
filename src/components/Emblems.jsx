import { useId } from 'react'

/** Agathiyar (sage) portrait emblem, drawn as SVG so it stays sharp at any size. */
export function AgathiyarEmblem({ className = '', title = 'அகத்தியர்' }) {
  const u = useId().replace(/:/g, '')
  const mala = Array.from({ length: 15 }, (_, i) => {
    const a = (200 + i * 10) * Math.PI / 180
    return [60 + 34 * Math.cos(a) * -1, 96 + 16 * Math.sin(a) * -1]
  })
  return (
    <svg className={className} viewBox="0 0 120 120" role="img" aria-label={title}>
      <defs>
        <radialGradient id={`ag-bg${u}`} cx="50%" cy="42%" r="60%">
          <stop offset="0" stopColor="#fff1c2" /><stop offset=".55" stopColor="#f6b94c" /><stop offset="1" stopColor="#c8611b" />
        </radialGradient>
        <linearGradient id={`ag-beard${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9dbe4" />
        </linearGradient>
        <linearGradient id={`ag-robe${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8741f" /><stop offset="1" stopColor="#b9480f" />
        </linearGradient>
        <clipPath id={`ag-clip${u}`}><circle cx="60" cy="60" r="58" /></clipPath>
      </defs>
      <circle cx="60" cy="60" r="58" fill={`url(#ag-bg${u})`} />
      <g clipPath={`url(#ag-clip${u})`}>
        {/* halo rays */}
        <circle cx="60" cy="46" r="40" fill="none" stroke="#fff6d8" strokeOpacity=".55" strokeWidth="1.4" strokeDasharray="2 4" />
        {/* robe and shoulders */}
        <path d="M14 122 C18 96 34 84 60 84 C86 84 102 96 106 122 Z" fill={`url(#ag-robe${u})`} />
        <path d="M40 88 L60 122 L80 88" fill="none" stroke="#8f3209" strokeWidth="1.4" strokeOpacity=".5" />
        {/* jata (matted hair bun) */}
        <ellipse cx="60" cy="18" rx="13" ry="11" fill="#9a8f86" />
        <path d="M48 19 Q60 12 72 19" fill="none" stroke="#6d635c" strokeWidth="1.3" />
        <path d="M49 24 Q60 18 71 24" fill="none" stroke="#6d635c" strokeWidth="1.3" />
        <circle cx="60" cy="9" r="2.6" fill="#7a2b12" /><circle cx="54" cy="10.5" r="2" fill="#7a2b12" /><circle cx="66" cy="10.5" r="2" fill="#7a2b12" />
        {/* hair falling behind the head */}
        <path d="M38 40 C36 24 46 22 60 22 C74 22 84 24 82 40 C84 56 82 70 78 80 L42 80 C38 70 36 56 38 40 Z" fill="#c9ccd6" />
        {/* face */}
        <ellipse cx="60" cy="47" rx="16" ry="19" fill="#d99a6c" />
        <ellipse cx="44.5" cy="49" rx="2.6" ry="4.2" fill="#c98a5c" /><ellipse cx="75.5" cy="49" rx="2.6" ry="4.2" fill="#c98a5c" />
        {/* vibhuti and kumkum */}
        <path d="M50 35.5 H70 M49.5 38.5 H70.5 M50 41.5 H70" stroke="#fffaf0" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="60" cy="38.5" r="1.9" fill="#d0201c" />
        {/* brows and closed meditative eyes */}
        <path d="M50 44.5 Q54 43 57.5 44.5 M62.5 44.5 Q66 43 70 44.5" fill="none" stroke="#f2f2f5" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M51 48.5 Q54 50.5 57 48.5 M63 48.5 Q66 50.5 69 48.5" fill="none" stroke="#5a2f17" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M60 49 Q58.5 54 59.2 55.5 Q60 56.3 61.4 55.6" fill="none" stroke="#b77a50" strokeWidth="1.1" strokeLinecap="round" />
        {/* beard and moustache */}
        <path d="M44 52 C44 62 46 70 52 76 C54 86 57 96 60 104 C63 96 66 86 68 76 C74 70 76 62 76 52 C72 60 68 62 60 62 C52 62 48 60 44 52 Z" fill={`url(#ag-beard${u})`} />
        <path d="M60 58.5 C55 57 50 58 47 61.5 C51 60.5 55 61 60 61.6 C65 61 69 60.5 73 61.5 C70 58 65 57 60 58.5 Z" fill="#ffffff" stroke="#cfd2dc" strokeWidth=".5" />
        <path d="M53 70 Q56 80 58 92 M67 70 Q64 80 62 92 M60 66 V98" fill="none" stroke="#c4c8d3" strokeWidth=".8" strokeLinecap="round" />
        {/* rudraksha mala */}
        {mala.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#6b2410" stroke="#3d1407" strokeWidth=".4" />)}
      </g>
      <circle cx="60" cy="60" r="58" fill="none" stroke="#ffe2a0" strokeWidth="2" />
    </svg>
  )
}

/** Small Siva linga emblem (lingam on avudaiyar, with vibhuti and kumkum). */
export function SivaLingaEmblem({ className = '', title = 'சிவலிங்கம்' }) {
  const u = useId().replace(/:/g, '')
  return (
    <svg className={className} viewBox="0 0 64 48" role="img" aria-label={title}>
      <defs>
        <linearGradient id={`sl-stone${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a4958" /><stop offset=".45" stopColor="#8d8ca0" /><stop offset="1" stopColor="#3e3d4b" />
        </linearGradient>
      </defs>
      <ellipse cx="29" cy="22" rx="22" ry="20" fill="#ffd77a" opacity=".22" />
      {/* avudaiyar (base with spout) */}
      <path d="M8 30 H50 Q58 30 61 33 Q58 36 50 35.5 H44 V38 H14 V35.5 H8 Q5 33 8 30 Z" fill={`url(#sl-stone${u})`} />
      <rect x="11" y="38" width="36" height="5" rx="1.2" fill={`url(#sl-stone${u})`} />
      <rect x="7" y="43" width="44" height="4" rx="1.2" fill={`url(#sl-stone${u})`} />
      {/* lingam */}
      <path d="M19 30 V15 C19 6 39 6 39 15 V30 Z" fill={`url(#sl-stone${u})`} />
      <path d="M21.5 16 H36.5 M21 19 H37 M21.5 22 H36.5" stroke="#fffaf0" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="29" cy="19" r="1.7" fill="#d0201c" />
      {/* flowers */}
      <circle cx="16" cy="29" r="2.4" fill="#f2b544" /><circle cx="42" cy="29" r="2.4" fill="#f2b544" /><circle cx="29" cy="29.6" r="2" fill="#e85d3a" />
    </svg>
  )
}

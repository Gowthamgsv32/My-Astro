import { goSection } from '../lib/nav.js'

/** A link to another result section (and an anchor inside it). */
export default function Go({ sec, anchor, children, className = '', title }) {
  return (
    <a
      href={`#${anchor || sec}`}
      className={`go-link ${className}`.trim()}
      title={title || 'அந்தப் பகுதிக்குச் செல்ல'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); goSection(sec, anchor) }}
    >
      {children}
    </a>
  )
}

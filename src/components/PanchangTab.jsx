import TodayPanchang, { useTodayPanchang } from './TodayPanchang.jsx'
import HoraTable from './HoraTable.jsx'
import MuhurthamFinder from './MuhurthamFinder.jsx'

/** பஞ்சாங்கம் tab: today's panchangam, ஓரை and the முகூர்த்தம் finder, for one location. */
export default function PanchangTab({ hidden, chart, lang = 'ta' }) {
  const today = useTodayPanchang(!hidden)
  if (hidden) return <section id="panchang" className="tab hidden" />
  return (
    <section id="panchang" className="tab panchang-tab">
      <div className="pt-grid">
        <TodayPanchang lang={lang} today={today} />
        <HoraTable p={today.p} lang={lang} />
      </div>
      <MuhurthamFinder loc={today.loc} chart={chart} lang={lang} />
    </section>
  )
}

import TodayPanchang, { useTodayPanchang } from './TodayPanchang.jsx'
import HoraTable from './HoraTable.jsx'
import GowriTable from './GowriTable.jsx'
import MuhurthamFinder from './MuhurthamFinder.jsx'
import { TodayTemples } from './TempleGuideSection.jsx'
import DobStarCard from './DobStarCard.jsx'
import VeeduAdaippuCard from './VeeduAdaippuCard.jsx'
import WeeklyRasiCard from './WeeklyRasiCard.jsx'
import MahaVyatipataCard from './MahaVyatipataCard.jsx'

/** பஞ்சாங்கம் tab: today's panchangam, கௌரி நேரம், ஓரை and the முகூர்த்தம் finder, for one location. */
export default function PanchangTab({ hidden, chart, lang = 'ta' }) {
  const today = useTodayPanchang(!hidden)
  if (hidden) return <section id="panchang" className="tab hidden" />
  return (
    <section id="panchang" className="tab panchang-tab">
      <div className="pt-grid">
        <div className="pt-col">
          <TodayPanchang lang={lang} today={today} />
          <GowriTable p={today.p} />
          <TodayTemples p={today.p} />
          <DobStarCard />
          <VeeduAdaippuCard />
        </div>
        <HoraTable p={today.p} lang={lang} />
      </div>
      <MuhurthamFinder loc={today.loc} chart={chart} lang={lang} />
      <WeeklyRasiCard loc={today.loc} />
      <MahaVyatipataCard />
    </section>
  )
}

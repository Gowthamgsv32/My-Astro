import { names, planets, signs } from '../lib/astro.js'

export const SignOptions = () => signs.map((s, i) => <option key={i} value={i}>{s}</option>)
export const PlanetOptions = () => planets.map((p) => <option key={p} value={p}>{names[p]}</option>)
export const HouseOptions = () => Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)

export function AdvancedRuleFields({ defaults = {} }) {
  const d = (k) => defaults[k] ?? ''
  return (
    <fieldset className="advanced">
      <legend>Advanced Conditions (Optional)</legend>
      <label>கோச்சார ராகு ராசி<select name="transitSign" defaultValue={d('transitSign')}><option value="">Any</option><SignOptions /></select></label>
      <label>லக்ன ராசி<select name="lagnaSign" defaultValue={d('lagnaSign')}><option value="">Any</option><SignOptions /></select></label>
      <label>சந்திர ராசி<select name="moonSign" defaultValue={d('moonSign')}><option value="">Any</option><SignOptions /></select></label>
      <label>கூடுதல் ஜனன கிரகம்<select name="extraPlanet" defaultValue={d('extraPlanet')}><option value="">Any</option><PlanetOptions /></select></label>
      <label>அதன் ராசி<select name="extraSign" defaultValue={d('extraSign')}><option value="">Any</option><SignOptions /></select></label>
      <label>அதன் பாவகம்<select name="extraHouse" defaultValue={d('extraHouse')}><option value="">Any</option><HouseOptions /></select></label>
      <label>நடப்பு தசா நாதன்<select name="dasaLord" defaultValue={d('dasaLord')}><option value="">Any</option><PlanetOptions /></select></label>
      <label>நடப்பு புத்தி நாதன்<select name="bhuktiLord" defaultValue={d('bhuktiLord')}><option value="">Any</option><PlanetOptions /></select></label>
      <label>குறிப்புகள் (கணினி சரிபார்க்காத நிபந்தனைகள்)<textarea name="conditionNotes" rows={2} defaultValue={d('conditionNotes')} placeholder="தசை, பார்வை போன்றவற்றை இங்கே எழுதலாம்; இது automatic matching-ல் சேராது" /></label>
    </fieldset>
  )
}

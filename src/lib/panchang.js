import { Planet, RiseTransitFlag } from '@swisseph/browser'
import { addDays, daysBetween, localParts, localToUtc, localToUtcWithOffset } from './time.js'

const mod = (n, m = 360) => ((n % m) + m) % m
const NAK_SPAN = 360 / 27

/**
 * Panchang details at birth, as indices into the tables in tables.js.
 * zone: IANA time zone name, or a fixed UTC offset in minutes.
 * The Hindu day (வாரம், Tamil date) runs from sunrise to sunrise.
 */
export function computePanchang(swe, sidereal, { utc, lat, lon, zone, sunLon, moonLon }) {
  const jdOf = (d) => swe.dateToJulianDay(d)
  const midnight = (dateStr) => (typeof zone === 'number' ? localToUtcWithOffset(dateStr, '00:00', zone) : localToUtc(dateStr, '00:00', zone))
  const sunEvent = (dateStr, flag) => {
    try {
      return swe.calculateRiseTransitSet(jdOf(midnight(dateStr)), Planet.Sun, flag, lon, lat, 0).time
    } catch {
      return null // polar day/night: no sunrise or sunset
    }
  }
  const sunLonAt = (jd) => sidereal(jd, Planet.Sun)

  const jdBirth = jdOf(utc)
  const civil = localParts(utc, zone).date
  const sunrise = sunEvent(civil, RiseTransitFlag.Rise)
  const hinduDate = sunrise != null && jdBirth < sunrise ? addDays(civil, -1) : civil
  const weekday = new Date(hinduDate + 'T00:00:00Z').getUTCDay()

  // Tithi, karana, yoga, nakshatra at the moment of birth.
  const elong = mod(moonLon - sunLon)
  const tithi = Math.floor(elong / 12) // 0..29
  const karana = Math.floor(elong / 6) // 0..59
  const yoga = Math.floor(mod(sunLon + moonLon) / NAK_SPAN)
  const nakshatra = Math.floor(moonLon / NAK_SPAN) % 27
  const pada = Math.floor((moonLon % NAK_SPAN) / (NAK_SPAN / 4))

  // Tamil solar date: the month starts on the day of the Sun's sign change (sankranti)
  // if it happens before sunset, otherwise on the next day.
  const sunsetD = sunEvent(hinduDate, RiseTransitFlag.Set) ?? jdOf(midnight(addDays(hinduDate, 1)))
  const month = Math.floor(sunLonAt(sunsetD).longitude / 30)
  let s = sunsetD
  for (let i = 0; i < 8; i++) {
    const p = sunLonAt(s)
    const past = mod(p.longitude - month * 30 + 180) - 180
    s -= past / p.speed
  }
  const sankrantiDate = localParts(new Date((s - 2440587.5) * 86400000), zone).date
  const sankrantiSunset = sunEvent(sankrantiDate, RiseTransitFlag.Set)
  const firstDay = sankrantiSunset != null && s > sankrantiSunset ? addDays(sankrantiDate, 1) : sankrantiDate
  const day = daysBetween(firstDay, hinduDate) + 1
  const gYear = +hinduDate.slice(0, 4)
  const gMonth = +hinduDate.slice(5, 7)
  const tamilYear = mod((month >= 8 && gMonth <= 4 ? gYear - 1 : gYear) - 1987, 60)

  // the Hindu day's sunrise, sunset and next sunrise (Julian days) – for மாந்தி / குளிகை
  const dayJd = { rise: sunEvent(hinduDate, RiseTransitFlag.Rise), set: sunEvent(hinduDate, RiseTransitFlag.Set), next: sunEvent(addDays(hinduDate, 1), RiseTransitFlag.Rise), birth: jdBirth }

  return {
    dayJd, hinduDate, weekday, tithi, karana, yoga, nakshatra, pada,
    tamilMonth: month, tamilDay: day, tamilYear,
    sunrise: sunrise != null ? new Date((sunrise - 2440587.5) * 86400000).toISOString() : null,
    sankranti: new Date((s - 2440587.5) * 86400000).toISOString(),
  }
}

// ஆப்ஷன் செயின் (Kite / Excel / CSV) படித்து: PCR, OI ஆதரவு / தடை, மேக்ஸ் பெயின், புதிய OI சேர்க்கை.
// கோப்பு உலாவிக்குள்ளேயே படிக்கப்படும் – எங்கும் அனுப்பப்படாது.

/** .xlsx (zip) → { sheetName: rows[][] } – DecompressionStream கொண்டு சிறு unzip. */
export async function readXlsx(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf)
  let eocd = -1
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break }
  if (eocd < 0) throw Error('xlsx கோப்பு அல்ல')
  const n = dv.getUint16(eocd + 10, true)
  let p = dv.getUint32(eocd + 16, true)
  const files = {}
  const dec = new TextDecoder()
  for (let k = 0; k < n; k++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true)
    const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true)
    const off = dv.getUint32(p + 42, true)
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nl))
    p += 46 + nl + el + cl
    if (!/^xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml$|^xl\/_rels\/workbook\.xml\.rels$/.test(name)) continue
    const lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true)
    const data = u8.subarray(off + 30 + lnl + lel, off + 30 + lnl + lel + csize)
    files[name] = method === 0 ? dec.decode(data) : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
  }
  const xml = (s) => new DOMParser().parseFromString(s || '<x/>', 'application/xml')
  const ss = [...xml(files['xl/sharedStrings.xml']).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join(''))
  const rels = Object.fromEntries([...xml(files['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship')].map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]))
  const out = {}
  for (const s of xml(files['xl/workbook.xml']).getElementsByTagName('sheet')) {
    const target = rels[s.getAttribute('r:id')] || ''
    const doc = xml(files['xl/' + target.replace(/^\/?xl\//, '')])
    const rows = []
    for (const r of doc.getElementsByTagName('row')) {
      const ri = +r.getAttribute('r') - 1, row = []
      for (const c of r.getElementsByTagName('c')) {
        const ref = c.getAttribute('r'), t = c.getAttribute('t')
        const col = [...ref.replace(/\d+/g, '')].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1
        const v = c.getElementsByTagName('v')[0]?.textContent
        row[col] = t === 's' ? ss[+v] : t === 'inlineStr' ? c.textContent : t === 'str' || t === 'b' ? v : v == null || v === '' ? null : +v
      }
      rows[ri] = row
    }
    out[s.getAttribute('name')] = rows
  }
  return out
}

export function readCsv(text) {
  return { CSV: text.split(/\r?\n/).map((l) => l.split(',').map((x) => { const t = x.trim().replace(/^"|"$/g, ''); return t !== '' && !Number.isNaN(+t) ? +t : t || null })) }
}

const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null)

/** rows[][] → பகுப்பு; STRIKE தலைப்பு இல்லையெனில் null */
export function analyseChain(rows, name = '') {
  const hi = rows.findIndex((r) => r?.some((c) => String(c ?? '').trim().toUpperCase() === 'STRIKE'))
  if (hi < 0) return null
  const H = rows[hi].map((c) => String(c ?? '').trim().toUpperCase())
  const s = H.indexOf('STRIKE')
  const left = (h) => { for (let i = s - 1; i >= 0; i--) if (H[i] === h) return i; return -1 }
  const right = (h) => H.findIndex((x, i) => i > s && x === h)
  const c = { oi: left('OI'), chg: left('OI CHG'), ltp: left('LTP') }, pcol = { oi: right('OI'), chg: right('OI CHG'), ltp: right('LTP') }
  if (c.oi < 0 || pcol.oi < 0) return null
  const st = []
  for (const r of rows.slice(hi + 1)) {
    const k = num(r?.[s])
    if (k == null) continue
    st.push({ k, ce: num(r[c.oi]) || 0, pe: num(r[pcol.oi]) || 0, ceChg: num(r[c.chg]) || 0, peChg: num(r[pcol.chg]) || 0, ceLtp: num(r[c.ltp]), peLtp: num(r[pcol.ltp]) })
  }
  if (!st.length) return null
  // மேல் வரிகளிலிருந்து Spot / ATM / Updated / தலைப்பு
  const meta = {}
  for (const r of rows.slice(0, hi)) (r || []).forEach((v, i) => { const key = String(v ?? '').trim(); if (/^(Spot|ATM|Updated|PCR \(OI\))$/i.test(key)) meta[key.toLowerCase()] = r[i + 1] })
  const title = rows.slice(0, hi).flat().find((v) => typeof v === 'string' && /option chain/i.test(v)) || name
  let updated = meta.updated
  if (typeof updated === 'number') updated = new Date(Math.round((updated - 25569) * 86400000) - 19800000).toISOString()
  const sum = (f) => st.reduce((a, x) => a + f(x), 0)
  const ceT = sum((x) => x.ce), peT = sum((x) => x.pe)
  const top = (f, n = 2) => [...st].sort((a, b) => f(b) - f(a)).slice(0, n).filter((x) => f(x) > 0)
  const pain = st.map(({ k }) => ({ k, v: sum((x) => x.ce * Math.max(0, k - x.k) + x.pe * Math.max(0, x.k - k)) }))
  const maxPain = pain.reduce((a, b) => (b.v < a.v ? b : a)).k
  const pcr = peT && ceT ? peT / ceT : null
  const chgPcr = sum((x) => x.ceChg) ? sum((x) => x.peChg) / sum((x) => x.ceChg) : null
  const spot = num(meta.spot)
  const ref = num(meta.atm) ?? spot
  const otmC = (f) => (x) => (ref == null || x.k >= ref ? f(x) : 0), otmP = (f) => (x) => (ref == null || x.k <= ref ? f(x) : 0)
  const res = top(otmC((x) => x.ce)), sup = top(otmP((x) => x.pe))
  const mood = pcr == null ? 'n' : pcr >= 1.2 ? 'g' : pcr <= 0.7 ? 'b' : 'n'
  return {
    title: String(title).split('|')[0].trim(), expiry: (String(title).match(/Expiry\s*([^|]+)/i) || [])[1]?.trim(), spot, atm: num(meta.atm), updated,
    pcr, chgPcr, maxPain, resistance: res, support: sup,
    ceAdd: top(otmC((x) => x.ceChg), 1)[0], peAdd: top(otmP((x) => x.peChg), 1)[0], mood,
    range: sup[0] && res[0] ? [sup[0].k, res[0].k] : null, count: st.length,
    spotVsPain: spot != null ? spot - maxPain : null,
  }
}

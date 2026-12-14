import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { IDLE_CHOICES, lastEmail, clearConfig, flush, getConfig, idleExpired, idleMinutes, loginRequired, meta, setIdleMinutes, touch, onCloud, pull, session, setConfig, setupLink, signIn, signOut, takeSetupLink, unlocked } from '../lib/cloud.js'

/** Shows the login page while cloud is set up on this device and nobody is signed in. */
export default function CloudGate({ children }) {
  const [state, setState] = useState('check') // check | setup | login | open
  useEffect(() => {
    takeSetupLink()
    let live = true
    const start = async () => {
      if (idleExpired()) await signOut()
      const ok = await unlocked()
      if (live) setState(ok ? 'open' : getConfig() ? 'login' : loginRequired() ? 'setup' : 'open')
    }
    start()
    const off = onCloud((e) => e.type === 'signed-out' && setState('login'))
    return () => { live = false; off() }
  }, [])
  useEffect(() => {
    if (state !== 'open' || !session()) return
    // Automatic logout: lock the app after the chosen time without use.
    const lock = async () => { await signOut(); setState('login') }
    const check = () => { if (idleExpired()) { lock(); return true } return false }
    if (check()) return
    touch(true)
    pull()
    const onUse = () => touch()
    const onVis = () => {
      if (document.visibilityState === 'visible') { if (!check()) { touch(true); pull() } } else flush().catch(() => {})
    }
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    evs.forEach((e) => window.addEventListener(e, onUse, { passive: true }))
    document.addEventListener('visibilitychange', onVis)
    const t = setInterval(check, 20000)
    return () => {
      evs.forEach((e) => window.removeEventListener(e, onUse))
      document.removeEventListener('visibilitychange', onVis)
      clearInterval(t)
    }
  }, [state])
  if (state === 'check') return null
  if (state === 'setup') return (
    <main className="cloud-login">
      <div className="cloud-card">
        <h1>🔒 My Astrology AI</h1>
        <p className="muted">இந்த device-ல் முதல் முறை: Cloud இணைப்பை அமைக்கவும் (அல்லது ஏற்கனவே உள்ள device-ல் இருந்து அமைப்பு link-ஐத் திறக்கவும்).</p>
        <SetupForm />
      </div>
    </main>
  )
  if (state === 'login') return <LoginPage onDone={() => setState('open')} />
  return children
}

function LoginPage({ onDone }) {
  const [email, setEmail] = useState(lastEmail)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try { await signIn(email, password); onDone() } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  const reset = () => {
    if (!confirm('இந்த device-ல் உள்ள Cloud அமைப்பை நீக்கவா? (Cloud-ல் உள்ள data அழியாது)')) return
    clearConfig(); location.reload()
  }
  return (
    <main className="cloud-login">
      <form className="cloud-card" onSubmit={submit}>
        <h1>🔒 My Astrology AI</h1>
        <p className="muted">உங்கள் கணக்கில் உள்நுழையுங்கள்</p>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {err && <p className="cloud-err" role="alert">{err}</p>}
        <button className="primary" disabled={busy}>{busy ? 'உள்நுழைகிறது…' : 'உள்நுழை'}</button>
        <button type="button" className="linkish" onClick={reset}>Cloud அமைப்பை நீக்கு</button>
      </form>
    </main>
  )
}

const ago = (t) => {
  if (!t) return 'இன்னும் இல்லை'
  const m = Math.round((Date.now() - t) / 60000)
  return m < 1 ? 'இப்போது' : m < 60 ? `${m} நிமிடம் முன்` : new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

/** Sidebar button + panel: set up the Supabase project, see sync status, sign out. */
export function CloudButton({ notify }) {
  const [open, setOpen] = useState(false)
  const [st, setSt] = useState(meta)
  useEffect(() => onCloud((e) => e.type === 'status' && setSt(e)), [])
  const on = Boolean(getConfig() && session())
  const label = !on ? '☁ Cloud' : st.busy ? '☁ …' : st.error ? '☁ ⚠' : st.dirty ? '☁ •' : '☁ ✓'
  return (
    <>
      <button className="ghost" onClick={() => setOpen(true)} title="Cloud சேமிப்பு / உள்நுழைவு">{label}</button>
      {open && createPortal(<CloudPanel st={st} onClose={() => setOpen(false)} notify={notify} />, document.body)}
    </>
  )
}

function CloudPanel({ st, onClose, notify }) {
  const cfg = getConfig()
  const s = session()
  const syncNow = async () => {
    try { await flush(); await pull(); notify('Cloud-உடன் ஒத்திசைக்கப்பட்டது') } catch (e) { notify(e.message, true) }
  }
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(setupLink()); notify('அமைப்பு link copy ஆனது – மற்ற device-ல் திறக்கவும்') } catch { prompt('இந்த link-ஐ copy செய்யுங்கள்', setupLink()) }
  }
  const out = async () => {
    if (!confirm('வெளியேறவா? இந்த device-ல் உள்ள data நீக்கப்படும் (Cloud-ல் பத்திரமாக இருக்கும்).')) return
    await signOut(); location.reload()
  }
  return (
    <div className="cloud-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cloud-card" role="dialog" aria-modal="true" aria-label="Cloud">
        <button className="cloud-x" onClick={onClose} aria-label="மூடு">×</button>
        <h2>☁ Cloud சேமிப்பு (Supabase)</h2>
        {cfg && s ? (
          <>
            <p>உள்நுழைந்தவர்: <b>{s.email}</b></p>
            {s.at && <p className="muted">இந்த device-ல் உள்நுழைந்தது: {new Date(s.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
            <IdlePick />
            <p className="muted">கடைசி ஒத்திசைவு: {ago(st.synced)}{st.dirty ? ' · அனுப்ப வேண்டிய மாற்றங்கள் உள்ளன' : ''}</p>
            {st.error && <p className="cloud-err">{st.error}</p>}
            <p className="muted">Data உங்கள் password-ஆல் இந்த device-லேயே encrypt செய்யப்பட்டு Cloud-க்கு அனுப்பப்படுகிறது. Supabase-க்குக் கூட அதைப் படிக்க முடியாது.</p>
            <div className="cloud-row">
              <button className="primary" onClick={syncNow}>இப்போது ஒத்திசை</button>
              <button className="ghost" onClick={copyLink}>மற்ற device அமைப்பு link</button>
              <button className="ghost" onClick={out}>🔒 வெளியேறு</button>
            </div>
          </>
        ) : (
          <SetupForm />
        )}
      </div>
    </div>
  )
}

function SetupForm() {
  const cfg = getConfig()
  const [url, setUrl] = useState(cfg?.url || '')
  const [key, setKey] = useState(cfg?.key || '')
  const [err, setErr] = useState('')
  const save = () => {
    try { setConfig(url, key); location.reload() } catch (e) { setErr(e.message) }
  }
  return (
    <>
      <p className="muted">Supabase → Connect (அல்லது Project Settings → API Keys) பக்கத்தில் உள்ள <b>Project URL</b>, <b>publishable / anon key</b> இரண்டையும் இங்கே ஒட்டுங்கள். <code>NEXT_PUBLIC_…=</code> உடன் முழு வரியை ஒட்டினாலும் போதும். (secret / service_role key-ஐ ஒருபோதும் கொடுக்க வேண்டாம்.)</p>
      <label>Project URL<input value={url} placeholder="https://xxxx.supabase.co" onChange={(e) => setUrl(e.target.value)} /></label>
      <label>publishable / anon key<textarea rows={3} value={key} onChange={(e) => setKey(e.target.value)} /></label>
      {err && <p className="cloud-err">{err}</p>}
      <div className="cloud-row">
        <button className="primary" onClick={save}>சேமித்து உள்நுழை</button>
        {cfg && <button className="ghost" onClick={() => { clearConfig(); location.reload() }}>அமைப்பை நீக்கு</button>}
      </div>
    </>
  )
}

function IdlePick() {
  const [m, setM] = useState(idleMinutes)
  return (
    <label className="cloud-idle">⏱ பயன்படுத்தாமல் இருந்தால் தானாக வெளியேறு
      <select value={m} onChange={(e) => { const v = Number(e.target.value); setM(v); setIdleMinutes(v) }}>
        {IDLE_CHOICES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
}

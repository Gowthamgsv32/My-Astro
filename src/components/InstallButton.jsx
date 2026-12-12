import { useEffect, useState } from 'react'

/** "App ஆக நிறுவு" – shown when the browser offers to install the site as an app. */
export default function InstallButton() {
  const [evt, setEvt] = useState(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const on = (e) => { e.preventDefault(); setEvt(e) }
    const ok = () => { setDone(true); setEvt(null) }
    window.addEventListener('beforeinstallprompt', on)
    window.addEventListener('appinstalled', ok)
    return () => { window.removeEventListener('beforeinstallprompt', on); window.removeEventListener('appinstalled', ok) }
  }, [])
  if (done) return <p className="side-install-done">✓ App நிறுவப்பட்டது</p>
  if (!evt) return null
  const install = async () => { evt.prompt(); const r = await evt.userChoice.catch(() => null); if (r?.outcome === 'accepted') setDone(true); setEvt(null) }
  return <button type="button" className="side-install" onClick={install}>📲 App ஆக நிறுவு <small>offline-லும் வேலை செய்யும்</small></button>
}

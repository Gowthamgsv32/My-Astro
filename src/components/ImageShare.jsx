import { useEffect, useState } from 'react'

// One button that draws a picture (make() → canvas), shows it, and offers the phone's share sheet
// (WhatsApp etc.) or a PNG download.
export default function ImageShare({ make, filename, label = '🖼️ படம் உருவாக்கு', notify, deps = [] }) {
  const [img, setImg] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url) }, [img])
  useEffect(() => { setImg(null) }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  const run = async () => {
    setBusy(true)
    try {
      const c = await make()
      const b = await new Promise((r) => c.toBlob(r, 'image/png'))
      setImg({ url: URL.createObjectURL(b), b })
    } catch { notify?.('படம் உருவாக்க முடியவில்லை', true) }
    setBusy(false)
  }
  const file = () => new File([img.b], filename, { type: 'image/png' })
  const save = () => { const a = document.createElement('a'); a.href = img.url; a.download = filename; a.click() }
  const share = async () => {
    const f = file()
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch { /* cancelled */ } return }
    save()
  }
  return (
    <div className="ishare">
      <button type="button" className={img ? '' : 'primary'} onClick={run} disabled={busy}>{busy ? 'உருவாகிறது…' : img ? '🔄 மீண்டும்' : label}</button>
      {img && (
        <>
          <img className="ishare-img" src={img.url} alt="பகிர வேண்டிய படம்" />
          <span className="ishare-act"><button type="button" className="primary" onClick={share}>📤 WhatsApp / பகிர்</button><button type="button" onClick={save}>⬇ PNG</button></span>
        </>
      )}
    </div>
  )
}

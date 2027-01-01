// Service worker: offline cache + decryption of the protected build.
// When access.json exists (deployed build, see scripts/encrypt-site.mjs) the listed files are
// AES-GCM encrypted. After login the page stores the person's id and password-derived key
// (non-extractable) in IndexedDB; here that key unwraps the build's content key and every
// listed file is decrypted on the way to the page. Without a valid login only the login page loads.
const CACHE = 'astro-ai-v3'
const SCOPE = new URL('./', self.location.href).href
const TYPES = { js: 'text/javascript', css: 'text/css', json: 'application/json', html: 'text/html; charset=utf-8', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' }

const idbGet = (k) => new Promise((res) => {
  const r = indexedDB.open('astro-lock', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('kv')
  r.onerror = () => res(null)
  r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null) }
})
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const open = (key, buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12))

// Opening the app: use the saved access list at once and refresh it in the background, so a slow
// network does not hold up the first screen. (A removed person is shut out from the next opening.)
let accessRefresh = null
async function loadAccess(preferCache) {
  if (preferCache) {
    const hit = await caches.match(SCOPE + 'access.json')
    if (hit) {
      accessRefresh = accessRefresh || fetchAccess().finally(() => { accessRefresh = null })
      return hit.json()
    }
  }
  return fetchAccess()
}
async function fetchAccess() {
  try {
    const r = await fetch(SCOPE + 'access.json', { cache: 'no-store' })
    if (r.status === 404) return null
    if (r.ok) {
      // A host that answers unknown paths with index.html (SPA fallback) means no lock either.
      let acc
      try { acc = await r.clone().json() } catch { return null }
      if (!acc || !Array.isArray(acc.files) || !Array.isArray(acc.users)) return null
      ;(await caches.open(CACHE)).put(SCOPE + 'access.json', r)
      return acc
    }
  } catch { /* offline */ }
  const hit = await caches.match(SCOPE + 'access.json')
  return hit ? hit.json() : undefined
}

// state: { open } (unencrypted build) | { files, key|null }
let statePromise = null
function getState(fresh) {
  if (!statePromise || fresh) {
    statePromise = (async () => {
      const acc = await loadAccess(true)
      if (acc === null) return { open: true }
      if (!acc) return { files: new Set(), key: null }
      const files = new Set(acc.files)
      const zipped = new Set(acc.zipped || [])
      const auth = await idbGet('auth')
      const u = auth && acc.users.find((x) => x.id === auth.id)
      if (!u) return { files, zipped, key: null }
      try {
        const raw = await open(auth.key, b64(u.w))
        return { files, zipped, key: await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']) }
      } catch { return { files, zipped, key: null } }
    })()
  }
  return statePromise
}

async function decrypted(st, rel) {
  const url = SCOPE + rel
  const c = await caches.open(CACHE)
  const ext = rel.split('.').pop().toLowerCase()
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream' }
  // Text files were gzipped before encryption (see encrypt-site.mjs): unzip them here.
  const respond = (buf) => new Response(st.zipped?.has(rel) ? new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')) : buf, { headers })
  const hit = await c.match(url)
  if (hit) {
    try {
      const out = respond(await open(st.key, new Uint8Array(await hit.arrayBuffer())))
      // Hashed build files (assets/…) never change: no need to download them again.
      if (!rel.startsWith('assets/')) fetch(url, { cache: 'no-cache' }).then((r) => r.ok && c.put(url, r)).catch(() => {})
      return out
    } catch { /* cached copy is from an older build */ }
  }
  const r = await fetch(url, { cache: 'no-cache' })
  if (!r.ok) return r
  c.put(url, r.clone())
  return respond(await open(st.key, new Uint8Array(await r.arrayBuffer())))
}

const network = (req, key) => fetch(req).then((res) => {
  if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key || req, copy)) }
  return res
}).catch(() => caches.match(key || req))

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== 'astro-reminders').map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('message', (e) => { if (e.data === 'auth-changed') statePromise = null })

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return
  const rel = new URL(req.url).pathname.slice(new URL(SCOPE).pathname.length)
  if (rel === 'access.json' || rel === 'sw.js') return
  if (req.mode === 'navigate') {
    const prev = statePromise
    const next = getState(true)
    // Open (no login) site: start the page at once; the lock state is refreshed in the background.
    e.respondWith((prev || next).then((st) => (st.open ? st : next)).then((st) => {
      if (st.open) return network(req, SCOPE + 'index.html')
      if (st.key) return decrypted(st, 'app.html').catch(() => network(SCOPE + 'index.html'))
      return network(SCOPE + 'index.html')
    }))
    return
  }
  e.respondWith(getState(false).then((st) => {
    if (!st.open && st.files.has(rel)) {
      return st.key ? decrypted(st, rel) : new Response('Locked', { status: 403 })
    }
    return caches.open(CACHE).then(async (c) => {
      const hit = await c.match(req)
      const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res }).catch(() => hit)
      return hit || net
    })
  }))
})

// 🔔 Tarpanam reminders: the page stores the year's list in the 'astro-reminders' cache; a periodic
// background check (where the browser allows it) shows today's / tomorrow's day once.
const istDay = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
async function remindDue() {
  const c = await caches.open('astro-reminders')
  const r = await c.match('./__reminders.json')
  if (!r) return
  const list = await r.json()
  const today = istDay(new Date()), tom = istDay(new Date(Date.now() + 864e5))
  const sent = await c.match('./__sent')
  if (sent && (await sent.text()) === today) return
  const due = list.filter((x) => x.date === today || x.date === tom)
  for (const x of due) await self.registration.showNotification(`${x.date === today ? 'இன்று' : 'நாளை'}: ${x.title}`, { body: `${x.time} · முன்னோர்களுக்குத் தர்ப்பணம் கொடுக்க வேண்டிய நாள்`, icon: './icon-192.png', badge: './icon-192.png', tag: 'tp-' + x.date })
  if (due.length) await c.put('./__sent', new Response(today))
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'tarpanam') e.waitUntil(remindDue().catch(() => {})) })
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((ws) => (ws[0] ? ws[0].focus() : self.clients.openWindow(SCOPE))))
})

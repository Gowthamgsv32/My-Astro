// Supabase cloud copy of the app's data (customers, rules, reports) + login.
//
// The data is encrypted in the browser (AES-GCM, key derived from the login password with
// PBKDF2) before it leaves the device, so Supabase only ever stores unreadable text.
// The project URL and public (anon / publishable) key are entered once per device in the app;
// nothing about the project is committed to the repository.
import { STORAGE_KEY, loadDb, saveDb } from './storage.js'

const CFG_KEY = 'astro.cloud'
const SES_KEY = 'astro.cloud.session'
const META_KEY = 'astro.cloud.meta' // { rev, synced, dirty }
const ITER = 310000

const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } }
const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

export const URL_RE = /^https:\/\/[a-z0-9-]+\.supabase\.co$/
export const cleanUrl = (u) => String(u || '').trim().replace(/\/+(rest|auth)\/v1.*$/, '').replace(/\/+$/, '')
export const validKey = (k) => /^(eyJ[\w-]+\.[\w-]+\.[\w-]+|sb_publishable_[\w-]{10,})$/.test(String(k || '').trim())

export const getConfig = () => { const c = read(CFG_KEY); return c && URL_RE.test(c.url) && validKey(c.key) ? c : null }
// Sites where the app opens only after login (anyone else sees just the login page).
export const LOGIN_HOSTS = ['jothidaragathiyar.netlify.app']
export const loginRequired = () => typeof location !== 'undefined' && (LOGIN_HOSTS.includes(location.hostname) || window.__REQUIRE_LOGIN__ === true)

/** Accepts the plain values or lines pasted from Supabase's .env box (NEXT_PUBLIC_SUPABASE_URL=… etc.). */
export function setConfig(url, key) {
  const all = `${url || ''}\n${key || ''}`
  url = all.match(/https:\/\/[a-z0-9-]+\.supabase\.co/)?.[0] || cleanUrl(url)
  key = all.match(/sb_publishable_[\w-]{10,}|eyJ[\w-]+\.[\w-]+\.[\w-]+/)?.[0] || String(key || '').trim()
  if (!URL_RE.test(url)) throw Error('Project URL சரியில்லை (https://xxxx.supabase.co போல இருக்க வேண்டும்)')
  if (!validKey(key)) throw Error('anon / publishable key சரியில்லை')
  write(CFG_KEY, { url, key })
}
export const clearConfig = () => write(CFG_KEY, null)

/** A link that sets up another device (URL + public key only; never a password). */
export function setupLink() {
  const c = getConfig()
  if (!c) return ''
  return location.origin + location.pathname + '#cloud=' + btoa(JSON.stringify({ u: c.url, k: c.key }))
}
/** Read a #cloud=… setup link on start; returns true if it configured this device. */
export function takeSetupLink() {
  const m = location.hash.match(/#cloud=([A-Za-z0-9+/=]+)/)
  if (!m) return false
  history.replaceState(null, '', location.pathname + location.search)
  try { const v = JSON.parse(atob(m[1])); setConfig(v.u, v.k); return true } catch { return false }
}

// ---------- key (kept on the device in IndexedDB, not extractable) ----------
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const r = indexedDB.open('astro-cloud', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('kv')
    r.onerror = () => rej(r.error)
    r.onsuccess = () => {
      const tx = r.result.transaction('kv', mode)
      const q = fn(tx.objectStore('kv'))
      tx.oncomplete = () => res(q?.result)
      tx.onerror = () => rej(tx.error)
    }
  })
}
const loadKey = () => idb('readonly', (s) => s.get('key')).catch(() => null)
const storeKey = (k) => idb('readwrite', (s) => s.put(k, 'key'))
const dropKey = () => idb('readwrite', (s) => s.delete('key')).catch(() => {})

async function deriveKey(password, userId) {
  const enc = new TextEncoder()
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('my-astro-vault:' + userId), iterations: ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s) }
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new T('gzip'))).arrayBuffer())
const canZip = typeof CompressionStream !== 'undefined'

async function seal(key, obj) {
  let data = new TextEncoder().encode(JSON.stringify(obj))
  if (canZip) data = await pipe(data, CompressionStream)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data))
  return JSON.stringify({ v: 1, z: canZip ? 1 : 0, iv: b64(iv), ct: b64(ct) })
}
async function open(key, text) {
  const p = JSON.parse(text)
  let data = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p.iv) }, key, unb64(p.ct)))
  if (p.z) data = await pipe(data, DecompressionStream)
  return JSON.parse(new TextDecoder().decode(data))
}

// ---------- auth (Supabase GoTrue REST) ----------
async function call(path, { method = 'GET', body, token, prefer } = {}) {
  const c = getConfig()
  if (!c) throw Error('Cloud அமைக்கப்படவில்லை')
  let r
  try {
    r = await fetch(c.url + path, {
      method,
      headers: { apikey: c.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(prefer ? { Prefer: prefer } : {}) },
      body: body == null ? undefined : JSON.stringify(body),
    })
  } catch {
    throw Object.assign(Error('இணைய இணைப்பு இல்லை – பிறகு மீண்டும் முயலுங்கள்'), { offline: true })
  }
  const t = await r.text()
  const j = t ? (() => { try { return JSON.parse(t) } catch { return t } })() : null
  if (!r.ok) {
    const msg = (j && (j.error_description || j.msg || j.message || j.error)) || 'HTTP ' + r.status
    throw Object.assign(Error(/invalid login|invalid_grant|credentials/i.test(msg) ? 'Email அல்லது password தவறு' : msg), { status: r.status })
  }
  return j
}

const keepSession = (j) => {
  const s = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000, user: j.user?.id, email: j.user?.email, at: session()?.at || Date.now() }
  write(SES_KEY, s)
  return s
}
export const session = () => read(SES_KEY)
export const lastEmail = () => session()?.email || read('astro.cloud.email') || ''

async function token() {
  const s = session()
  if (!s) throw Error('மீண்டும் உள்நுழையுங்கள்')
  if (Date.now() < s.exp) return s
  try {
    return keepSession(await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh } }))
  } catch (e) {
    if (e.status === 400 || e.status === 401) { write(SES_KEY, null); listeners.forEach((f) => f({ type: 'signed-out' })) }
    throw e
  }
}

/** Is this device unlocked (signed in, with its data key)? */
export async function unlocked() {
  return Boolean(getConfig() && session() && (await loadKey()))
}

export async function signIn(email, password) {
  write(SES_KEY, null)
  touch(true)
  const s = keepSession(await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email.trim().toLowerCase(), password } }))
  await storeKey(await deriveKey(password, s.user))
  await firstSync()
  return s
}

/** Sign out: send pending changes, then forget the login, the key and this device's copy. */
export async function signOut({ keepLocal = false } = {}) {
  try { await flush() } catch { /* offline: the cloud keeps its last copy */ }
  // Changes that could not be uploaded stay on the device and are joined at the next login.
  if (meta().dirty) keepLocal = true
  const s = session()
  if (s?.email) write('astro.cloud.email', s.email)
  if (s) call('/auth/v1/logout', { method: 'POST', token: s.access }).catch(() => {})
  write(SES_KEY, null); write(META_KEY, null)
  await dropKey()
  if (!keepLocal) try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
}

// ---------- automatic logout after a time without use ----------
const IDLE_KEY = 'astro.cloud.idle' // minutes; 0 = never
const ACT_KEY = 'astro.cloud.active'
export const IDLE_CHOICES = [[5, '5 நிமிடம்'], [15, '15 நிமிடம்'], [30, '30 நிமிடம்'], [60, '1 மணி நேரம்'], [240, '4 மணி நேரம்'], [0, 'தானாக வெளியேற வேண்டாம்']]
export const idleMinutes = () => { const v = read(IDLE_KEY); return Number.isFinite(v) ? v : 30 }
export const setIdleMinutes = (m) => { write(IDLE_KEY, m); touch(true) }
let lastTouch = 0
/** Note that the app is being used (written at most every 15 s). */
export function touch(force) {
  const now = Date.now()
  if (!force && now - lastTouch < 15000) return
  lastTouch = now
  write(ACT_KEY, now)
}
/** True when signed in and unused for longer than the chosen time. */
export function idleExpired() {
  const m = idleMinutes()
  if (!m || !session()) return false
  const last = read(ACT_KEY) || session().at
  if (!last) return false
  return Date.now() - last > m * 60000
}

// ---------- sync ----------
const listeners = new Set()
/** Subscribe to { type: 'data', db } (newer copy from the cloud) and { type: 'status', ... }. */
export function onCloud(fn) { listeners.add(fn); return () => listeners.delete(fn) }
const emit = (e) => listeners.forEach((f) => f(e))
export const meta = () => read(META_KEY) || { rev: 0 }
const setMeta = (m) => { write(META_KEY, { ...meta(), ...m }); emit({ type: 'status', ...meta() }) }

const LISTS = ['rules', 'customers', 'reports']
/** Join two copies item by item (same id: `a` wins). */
export function merge(a, b) {
  const out = { ...b, ...a }
  for (const k of LISTS) {
    const seen = new Set((a[k] || []).map((x) => x.id))
    out[k] = [...(a[k] || []), ...(b[k] || []).filter((x) => !seen.has(x.id))]
  }
  return out
}
const isEmpty = (d) => LISTS.every((k) => !d?.[k]?.length)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

async function fetchRemote() {
  const s = await token()
  const rows = await call(`/rest/v1/vault?select=data,rev&user_id=eq.${s.user}`, { token: s.access })
  if (!rows?.length) return null
  const key = await loadKey()
  try {
    return { rev: rows[0].rev, db: await open(key, rows[0].data) }
  } catch {
    throw Error('Cloud data-வைத் திறக்க முடியவில்லை (password மாறியிருக்கலாம்)')
  }
}

async function pushRemote(db, rev) {
  const s = await token()
  const data = await seal(await loadKey(), db)
  const body = { data, rev: rev + 1, updated_at: new Date().toISOString() }
  const rows = rev === 0
    ? await call('/rest/v1/vault?on_conflict=user_id', { method: 'POST', body: { user_id: s.user, ...body }, token: s.access, prefer: 'return=representation,resolution=ignore-duplicates' })
    : await call(`/rest/v1/vault?user_id=eq.${s.user}&rev=eq.${rev}`, { method: 'PATCH', body, token: s.access, prefer: 'return=representation' })
  return rows?.length ? rev + 1 : null // null = someone else wrote first
}

/** After login: join this device's data with the cloud copy. */
async function firstSync() {
  const local = loadDb()
  const remote = await fetchRemote()
  if (!remote) {
    setMeta({ rev: 0, dirty: !isEmpty(local) })
  } else {
    const joined = isEmpty(local) ? remote.db : merge(remote.db, local)
    saveDb(joined)
    setMeta({ rev: remote.rev, dirty: !same(joined, remote.db), synced: Date.now() })
  }
  await flush()
}

let timer, running
/** Called after every local save; uploads a few seconds later. */
export function schedule() {
  if (!session()) return
  setMeta({ dirty: true })
  clearTimeout(timer)
  timer = setTimeout(() => flush().catch(() => {}), 3000)
}

/** Upload pending changes now (joining with a newer cloud copy if another device wrote first). */
export async function flush() {
  if (running) return running
  running = (async () => {
    clearTimeout(timer)
    if (!session() || !meta().dirty) return
    emit({ type: 'status', ...meta(), busy: true })
    try {
      for (let i = 0; i < 3; i++) {
        const local = loadDb()
        const rev = await pushRemote(local, meta().rev)
        if (rev != null) { setMeta({ rev, dirty: false, synced: Date.now(), error: null }); return }
        const remote = await fetchRemote()
        const joined = merge(local, remote.db)
        saveDb(joined)
        setMeta({ rev: remote.rev })
        emit({ type: 'data', db: joined })
      }
      throw Error('Sync conflict')
    } catch (e) {
      setMeta({ error: e.message })
      throw e
    }
  })().finally(() => { running = null })
  return running
}

/** Fetch a newer cloud copy (e.g. when the app comes back to the screen). */
export async function pull() {
  if (!session() || running) return
  try {
    if (meta().dirty) return await flush()
    const remote = await fetchRemote()
    if (!remote || remote.rev === meta().rev) return setMeta({ synced: Date.now(), error: null })
    saveDb(remote.db)
    setMeta({ rev: remote.rev, synced: Date.now(), error: null })
    emit({ type: 'data', db: remote.db })
  } catch (e) {
    setMeta({ error: e.message })
  }
}

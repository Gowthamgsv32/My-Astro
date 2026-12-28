// Encrypts the built site (dist/) so only people on the access list can open it.
//
// SITE_USERS (a GitHub Actions secret, never committed): one person per line, "email password".
// Every build makes a fresh random content key K; the app's code, data and images are AES-GCM
// encrypted with K, and K is wrapped for each person with a key derived from their password
// (PBKDF2-SHA256). dist/index.html becomes a login page; sw.js decrypts files in the browser.
// Removing a line from SITE_USERS and redeploying shuts that person out.
import { webcrypto as crypto } from 'node:crypto'
import { copyFileSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = new URL('../dist/', import.meta.url).pathname
const ITER = 310000
// Tolerant of common paste slips: a leading "SITE_USERS=", wrapping quotes, "email,password" or "email:password".
const unq = (x) => x.trim().replace(/^(['"])(.*)\1$/, '$2').trim()
const users = (process.env.SITE_USERS || '').split(/\r?\n|;/).map((l) => unq(l.trim().replace(/^SITE_USERS\s*=\s*/i, ''))).filter((l) => l && !l.startsWith('#'))
  .map((l) => { const m = l.match(/^(\S+?@[^\s,:]+)[\s,:]+(.+)$/); return m && { email: unq(m[1]).toLowerCase(), password: unq(m[2]) } })
// Login is off until the SITE_USERS secret is added: the site is then published unencrypted.
if (!users.length) {
  // On Netlify (private repo hosting) never publish an open site: fail the deploy instead.
  if (process.env.NETLIFY === 'true' || process.env.REQUIRE_LOGIN === '1') {
    console.error('SITE_USERS is not set. Add it in Netlify → Site configuration → Environment variables ("email password", one per line). Refusing to publish an unprotected site.')
    process.exit(1)
  }
  console.log('SITE_USERS is not set – login is OFF, publishing the site without encryption.')
  process.exit(0)
}
if (users.some((u) => !u || !u.email.includes('@') || u.password.length < 10)) {
  console.error('SITE_USERS is malformed (one "email password" per line, password ≥ 10 characters). Refusing to publish an unprotected site.')
  process.exit(1)
}

const b64 = (u8) => Buffer.from(u8).toString('base64')
const enc = new TextEncoder()
const userId = async (email) => Buffer.from(await crypto.subtle.digest('SHA-256', enc.encode('my-astro:' + email))).toString('hex')
const seal = async (key, data) => {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data))
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out
}

const raw = crypto.getRandomValues(new Uint8Array(32))
const K = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt'])

// Files that hold the app or the PDF-derived data. Fonts, icons, the OCR engine and the
// Swiss Ephemeris wasm are third-party / harmless and stay plain.
const SKIP = /^(index\.html$|404\.html$|ocr\/|icon-|manifest\.webmanifest$|sw\.js$|agathiyar|.*\.woff2$|.*\.wasm$)/
const ENCRYPT = /\.(js|css|json|html|jpe?g|png)$/
writeFileSync(join(DIST, 'app.html'), readFileSync(join(DIST, 'index.html'), 'utf8')
  .replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow" />\n    <script>window.__ASTRO_LOCKED__ = true</script>')
  .replace('<div id="root"></div>', '<div id="root"><div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:16px system-ui,sans-serif;color:#3a2f8f"><div style="width:42px;height:42px;border:4px solid #d9d4f5;border-top-color:#3a2f8f;border-radius:50%;animation:s 1s linear infinite"></div>ஜாதக ஆப் திறக்கிறது…<style>@keyframes s{to{transform:rotate(360deg)}}</style></div></div>'))
const files = []
const walk = (dir) => readdirSync(dir).forEach((f) => {
  const p = join(dir, f)
  if (statSync(p).isDirectory()) return walk(p)
  const rel = relative(DIST, p).split('\\').join('/')
  if (SKIP.test(rel) || !ENCRYPT.test(rel)) return
  files.push(rel)
})
walk(DIST)
// Encrypted bytes cannot be compressed by the host, so text files are gzipped first (4 MB → ~0.9 MB
// for the main script); the service worker unzips them after decrypting.
const ZIP = /\.(js|css|json|html)$/
const zipped = []
for (const rel of files) {
  let buf = readFileSync(join(DIST, rel))
  if (ZIP.test(rel)) { buf = gzipSync(buf, { level: 9 }); zipped.push(rel) }
  writeFileSync(join(DIST, rel), await seal(K, buf))
}

const list = []
for (const u of users) {
  // Salt fixed per email, so a person stays logged in across deploys while their password is unchanged.
  const salt = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('my-astro-salt:' + u.email))).slice(0, 16)
  const base = await crypto.subtle.importKey('raw', enc.encode(u.password), 'PBKDF2', false, ['deriveKey'])
  const pk = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
  list.push({ id: await userId(u.email), s: b64(salt), i: ITER, w: b64(await seal(pk, raw)) })
}
list.sort((a, b) => a.id.localeCompare(b.id))
writeFileSync(join(DIST, 'access.json'), JSON.stringify({ v: 2, build: Date.now(), files, zipped, users: list }))
copyFileSync(new URL('./login.html', import.meta.url).pathname, join(DIST, 'index.html'))
writeFileSync(join(DIST, '404.html'), readFileSync(join(DIST, 'index.html')))
console.log(`Encrypted ${files.length} files for ${list.length} user(s).`)
// Masked check line for the deploy log: first letter of the email, its domain and the password length only.
for (const u of users) console.log(`  login: ${u.email[0]}***@${u.email.split('@')[1]} · password ${u.password.length} characters`)

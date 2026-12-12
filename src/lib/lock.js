// Login lock of the deployed site (scripts/encrypt-site.mjs, public/sw.js).
export const isLocked = () => import.meta.env.PROD && typeof window !== 'undefined' && window.__ASTRO_LOCKED__ === true

/** Forget this device's login and return to the login page. */
export function logout() {
  const r = indexedDB.open('astro-lock', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('kv')
  const done = () => { navigator.serviceWorker?.controller?.postMessage('auth-changed'); location.replace('./') }
  r.onerror = done
  r.onsuccess = () => { const tx = r.result.transaction('kv', 'readwrite'); tx.objectStore('kv').delete('auth'); tx.oncomplete = done; tx.onerror = done }
}

// Shared drawing helpers for the share pictures (life map, prediction proof, accuracy card):
// the purple–amber background, the app's own font, text wrapping and the astrologer's name footer.
export const BRAND_KEY = 'astro.brand'
export const brandName = () => (typeof localStorage !== 'undefined' && localStorage.getItem(BRAND_KEY)) || ''

export function canvasCard(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif'
  const F = (px, w = 600) => `${w} ${px}px ${font}`
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, '#2a1f6a'); g.addColorStop(0.6, '#4c1d95'); g.addColorStop(1, '#7c2d12')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  return { c, ctx, F, W, H }
}

/** Fill `text` in lines no wider than maxW; returns the number of lines used. */
export function wrapText(ctx, text, x, y, maxW, lh, maxLines = 6) {
  const words = String(text).split(/\s+/)
  let line = '', n = 0
  for (const w of words) {
    const t = line ? `${line} ${w}` : w
    if (ctx.measureText(t).width > maxW && line) {
      if (n === maxLines - 1) { ctx.fillText(`${line} …`, x, y + n * lh); return n + 1 }
      ctx.fillText(line, x, y + n * lh); n++; line = w
    } else line = t
  }
  if (line) { ctx.fillText(line, x, y + n * lh); n++ }
  return n
}

export function footer({ ctx, F, W, H }, brand = brandName()) {
  ctx.fillStyle = '#00000040'; ctx.fillRect(0, H - 96, W, 96)
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(30, 700)
  ctx.fillText(brand ? `— ${brand} —` : 'இறையருள் துணை 🙏', W / 2, H - 38)
}

// Copies the in-browser OCR engine (tesseract.js worker + core) and the Tamil and
// English language data from node_modules into public/ocr, so the photo reader
// works offline from our own site without any CDN.
import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const out = join(dirname(new URL(import.meta.url).pathname), '..', 'public', 'ocr')
mkdirSync(out, { recursive: true })
const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`))
const files = [
  [join(pkgDir('tesseract.js'), 'dist', 'worker.min.js'), 'worker.min.js'],
  ...['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js'].map((f) => [join(pkgDir('tesseract.js-core'), f), f]),
  ...['tam', 'eng'].map((l) => [join(pkgDir(`@tesseract.js-data/${l}`), '4.0.0_best_int', `${l}.traineddata.gz`), `${l}.traineddata.gz`]),
]
for (const [from, to] of files) copyFileSync(from, join(out, to))
console.log(`OCR files copied to public/ocr (${files.length})`)

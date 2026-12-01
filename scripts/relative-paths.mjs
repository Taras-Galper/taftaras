// Make the built site work from any folder (Hostinger public_html, a preview link, a subfolder).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const rewrite = (file, fromAssets) => {
  const up = fromAssets ? '../' : ''
  let s = readFileSync(file, 'utf8')
  s = s.replace(/(["'(=])\/(media|fonts)\//g, (_, q, dir) => `${q}${file.endsWith('.js') ? '' : up}${dir}/`)
  writeFileSync(file, s)
}
rewrite(join(dist, 'index.html'), false)
for (const f of readdirSync(join(dist, 'assets'))) {
  if (/\.(css|js)$/.test(f)) rewrite(join(dist, 'assets', f), true)
}
console.log('Rewrote /media and /fonts to relative paths')

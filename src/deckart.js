// Realistic playing-card artwork, generated as SVG data URIs so the flying
// cards are cheap to animate (each is just a div with a background image).
// Original designs: classic pip layouts, an engraved-style guilloche back.

const W = 250, H = 350
const SERIF = "Georgia, 'Times New Roman', serif"

const SUIT_PATHS = {
  S: '<path d="M50 0C65 25 100 40 100 62c0 16-12 26-26 26-10 0-18-5-22-12 1 12 6 20 14 24H34c8-4 13-12 14-24-4 7-12 12-22 12C12 88 0 78 0 62 0 40 35 25 50 0z"/>',
  H: '<path d="M50 90C20 65 0 46 0 25 0 10 12 0 26 0c11 0 20 7 24 17C54 7 63 0 74 0c14 0 26 10 26 25 0 21-20 40-50 65z"/>',
  D: '<path d="M50 0l38 50-38 50-38-50z"/>',
  C: '<circle cx="50" cy="26" r="22"/><circle cx="25" cy="58" r="22"/><circle cx="75" cy="58" r="22"/><path d="M45 50c0 26-6 40-16 50h42c-10-10-16-24-16-50z"/>',
}
const SUIT_BOX = { S: [100, 100], H: [100, 90], D: [100, 100], C: [100, 100] }
const RED = '#B3141B', BLACK = '#141414'
export const suitColor = (s) => (s === 'H' || s === 'D' ? RED : BLACK)
export const suitGlyph = { S: '♠', H: '♥', D: '♦', C: '♣' }

function pip(s, cx, cy, size, flip = false) {
  const [bw, bh] = SUIT_BOX[s]
  const k = size / bw
  const tx = cx - (bw * k) / 2, ty = cy - (bh * k) / 2
  const rot = flip ? ` rotate(180 ${bw / 2} ${bh / 2})` : ''
  return `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(3)})${rot}">${SUIT_PATHS[s]}</g>`
}

const L = 82, C = 125, R = 168
const LAYOUT = {
  2: [[C, 78], [C, 272]],
  3: [[C, 78], [C, 175], [C, 272]],
  4: [[L, 78], [R, 78], [L, 272], [R, 272]],
  5: [[L, 78], [R, 78], [C, 175], [L, 272], [R, 272]],
  6: [[L, 78], [R, 78], [L, 175], [R, 175], [L, 272], [R, 272]],
  7: [[L, 78], [R, 78], [C, 126], [L, 175], [R, 175], [L, 272], [R, 272]],
  8: [[L, 78], [R, 78], [C, 126], [L, 175], [R, 175], [C, 224], [L, 272], [R, 272]],
  9: [[L, 78], [R, 78], [L, 143], [R, 143], [C, 175], [L, 207], [R, 207], [L, 272], [R, 272]],
  10: [[L, 78], [R, 78], [C, 110], [L, 143], [R, 143], [L, 207], [R, 207], [C, 240], [L, 272], [R, 272]],
}

const uri = (svg) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`

function paper(id) {
  return `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .38  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset=".55" stop-color="#f6f1e4"/><stop offset="1" stop-color="#ebe3cf"/></linearGradient>`
}

function index(rank, s, col) {
  const one = `<text x="0" y="0" font-family="${SERIF}" font-size="30" font-weight="700" text-anchor="middle" fill="${col}" letter-spacing="${rank === '10' ? -3 : 0}">${rank}</text><g fill="${col}">${pip(s, 0, 20, 20)}</g>`
  return `<g transform="translate(24 40)">${one}</g><g transform="translate(${W - 24} ${H - 40}) rotate(180)">${one}</g>`
}

export function cardFace(rank, s) {
  const col = suitColor(s)
  let mid = ''
  if (LAYOUT[rank]) {
    mid = `<g fill="${col}">${LAYOUT[rank].map(([x, y]) => pip(s, x, y, 42, y > 180)).join('')}</g>`
  } else if (rank === 'A') {
    mid = `<g fill="${col}">${pip(s, C, 175, 110)}</g><circle cx="${C}" cy="175" r="78" fill="none" stroke="${col}" stroke-width="1" opacity=".35"/><circle cx="${C}" cy="175" r="84" fill="none" stroke="${col}" stroke-width=".6" opacity=".3" stroke-dasharray="2 3"/>`
  } else {
    // court card: framed, mirrored letter with suit, gold and colour bands
    const half = `<text x="${C}" y="160" font-family="${SERIF}" font-size="120" text-anchor="middle" fill="${col}">${rank}</text><g fill="${col}">${pip(s, 88, 85, 26)}</g><path d="M58 172h134" stroke="#C9A24B" stroke-width="3"/>`
    mid = `<rect x="52" y="52" width="146" height="246" fill="#fbf4e2" stroke="${col}" stroke-width="2"/><rect x="58" y="58" width="134" height="234" fill="none" stroke="#C9A24B" stroke-width="1"/>
      <clipPath id="ct"><rect x="52" y="52" width="146" height="123"/></clipPath><clipPath id="cb"><rect x="52" y="175" width="146" height="123"/></clipPath>
      <g clip-path="url(#ct)">${half}</g><g clip-path="url(#cb)" transform="rotate(180 ${C} 175)">${half}</g><path d="M52 175h146" stroke="${col}" stroke-width="1.5"/>`
  }
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${paper('p')}</defs>
    <rect width="${W}" height="${H}" rx="14" fill="url(#pg)"/><rect width="${W}" height="${H}" rx="14" filter="url(#p)"/>
    ${mid}${index(rank, s, col)}</svg>`)
}

// Engraved guilloche back in the given colour
export function cardBack(color) {
  let rose = ''
  for (let i = 0; i < 36; i++) rose += `<ellipse cx="125" cy="175" rx="62" ry="22" transform="rotate(${i * 5} 125 175)"/>`
  let rose2 = ''
  for (let i = 0; i < 24; i++) rose2 += `<ellipse cx="125" cy="175" rx="30" ry="9" transform="rotate(${i * 7.5} 125 175)"/>`
  let lattice = ''
  for (let i = -20; i < 40; i++) lattice += `<path d="M${i * 12} 0l200 350M${i * 12 + 200} 0l-200 350"/>`
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${paper('p')}
    <clipPath id="in"><rect x="16" y="16" width="218" height="318" rx="6"/></clipPath></defs>
    <rect width="${W}" height="${H}" rx="14" fill="url(#pg)"/>
    <rect x="16" y="16" width="218" height="318" rx="6" fill="${color}"/>
    <g clip-path="url(#in)" stroke="#f6eedb" stroke-width=".7" fill="none" opacity=".55">${lattice}</g>
    <rect x="16" y="16" width="218" height="318" rx="6" fill="none" stroke="#f6eedb" stroke-width="1.5"/>
    <rect x="24" y="24" width="202" height="302" rx="4" fill="none" stroke="#f6eedb" stroke-width=".8"/>
    <circle cx="125" cy="175" r="72" fill="${color}"/>
    <g stroke="#f6eedb" stroke-width=".8" fill="none">${rose}</g>
    <g stroke="#E9B96E" stroke-width=".8" fill="none">${rose2}</g>
    <circle cx="125" cy="175" r="74" fill="none" stroke="#f6eedb" stroke-width="1.6"/>
    <circle cx="125" cy="175" r="8" fill="#E9B96E"/>
    <rect width="${W}" height="${H}" rx="14" filter="url(#p)"/></svg>`)
}

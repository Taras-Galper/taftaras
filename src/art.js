// Generated SVG visuals for missions that do not have real images yet.
const NS = 'http://www.w3.org/2000/svg'

function rand(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

function hex(accent) {
  const R = 46, W = Math.sqrt(3) * R
  const cols = ['#1e3324', '#2a4f33', '#3E6B48', '#16221a', '#4d4730', '#24414f']
  const r = rand(7)
  let g = ''
  const cities = []
  for (let row = 0; row < 16; row++) for (let col = 0; col < 14; col++) {
    const x = col * W + (row % 2 ? W / 2 : 0) - 20, y = row * R * 1.5 - 10
    const pts = []
    for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); pts.push(`${(x + R * Math.cos(a)).toFixed(1)},${(y + R * Math.sin(a)).toFixed(1)}`) }
    g += `<polygon class="hx" points="${pts.join(' ')}" fill="${cols[Math.floor(r() * cols.length)]}" stroke="#E9B96E" stroke-opacity=".3" stroke-width="1.2"/>`
    if (r() < 0.07) cities.push([x, y])
  }
  cities.forEach(([x, y]) => { g += `<circle cx="${x}" cy="${y}" r="9" fill="${accent}"/><circle class="pulse" cx="${x}" cy="${y}" r="18" fill="none" stroke="${accent}" opacity=".6"/>` })
  for (let i = 0; i < cities.length - 1; i += 2) {
    const [a, b] = [cities[i], cities[i + 1]]
    g += `<path class="route" d="M${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 + 60} ${(a[1] + b[1]) / 2 - 60} ${b[0]} ${b[1]}" stroke="#E9B96E" stroke-width="3" stroke-dasharray="10 9" fill="none"/>`
  }
  // minimap
  g += `<rect x="760" y="560" width="150" height="110" fill="#0b0d0c" stroke="#E9B96E" stroke-opacity=".7"/><rect x="800" y="590" width="40" height="30" fill="none" stroke="#EFE6D2"/>`
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">${g}</svg>`
}

function browser(accent) {
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">
  <rect width="960" height="720" fill="#151716"/>
  <g transform="translate(200 120)">
    <rect width="700" height="480" rx="10" fill="#EFE6D2"/>
    <rect width="700" height="44" rx="10" fill="#1d1f1e"/><rect y="30" width="700" height="14" fill="#1d1f1e"/>
    <circle cx="24" cy="22" r="6" fill="#F26A1B"/><circle cx="46" cy="22" r="6" fill="#E9B96E"/><circle cx="68" cy="22" r="6" fill="${accent}"/>
    <rect x="110" y="12" width="420" height="20" rx="10" fill="#2a2d2b"/>
    <text x="40" y="120" font-family="Josefin Sans" font-weight="100" font-size="58" fill="#7A0B10" letter-spacing="6">WHO IS TO BLAME?</text>
    <rect x="40" y="160" width="300" height="10" fill="#c9bea5"/><rect x="40" y="182" width="240" height="10" fill="#c9bea5"/>
    <g class="bars">
      <rect class="bar" x="40" y="250" width="120" height="180" fill="#7A0B10"/>
      <rect class="bar" x="180" y="310" width="120" height="120" fill="#E9B96E"/>
      <rect class="bar" x="320" y="350" width="120" height="80" fill="${accent}"/>
      <rect class="bar" x="460" y="280" width="120" height="150" fill="#1d1f1e"/>
    </g>
    <rect x="40" y="430" width="620" height="2" fill="#1d1f1e"/>
  </g></svg>`
}

function nodes() {
  const n = [[120, 160, 'LOAD IMAGE'], [120, 420, 'PROMPT'], [420, 260, 'IMAGE → VIDEO'], [420, 520, 'MOTION'], [720, 360, 'RENDER']]
  let g = '<rect width="960" height="720" fill="#121413"/>'
  for (let x = 0; x < 960; x += 32) for (let y = 0; y < 720; y += 32) g += `<circle cx="${x}" cy="${y}" r="1" fill="#2a2d2b"/>`
  const links = [[0, 2], [1, 2], [2, 4], [3, 4], [1, 3]]
  links.forEach(([a, b]) => { const A = n[a], B = n[b]; g += `<path class="wire" d="M${A[0] + 200} ${A[1] + 50} C ${A[0] + 300} ${A[1] + 50}, ${B[0] - 100} ${B[1] + 50}, ${B[0]} ${B[1] + 50}" stroke="#E9B96E" stroke-width="2.5" fill="none"/>` })
  n.forEach(([x, y, t], i) => {
    g += `<g class="node"><rect x="${x}" y="${y}" width="200" height="100" rx="8" fill="#1d201e" stroke="${i === 2 ? '#F26A1B' : '#3E6B48'}" stroke-width="2"/>
    <rect x="${x}" y="${y}" width="200" height="28" rx="8" fill="${i === 2 ? '#F26A1B' : '#3E6B48'}"/><text x="${x + 12}" y="${y + 19}" font-family="Inter" font-weight="600" font-size="12" letter-spacing="2" fill="#0A0A0B">${t}</text>
    <rect x="${x + 12}" y="${y + 44}" width="140" height="8" fill="#3a3d3b"/><rect x="${x + 12}" y="${y + 64}" width="100" height="8" fill="#3a3d3b"/></g>`
  })
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">${g}</svg>`
}

function toolpath(accent) {
  let p = 'M200 200'
  for (let i = 0; i < 14; i++) { const y = 200 + i * 24; p += ` L${i % 2 ? 200 : 760} ${y} L${i % 2 ? 200 : 760} ${y + 24}` }
  let circ = ''
  for (let r = 20; r < 150; r += 18) circ += `<circle cx="480" cy="360" r="${r}" fill="none" stroke="${accent}" stroke-width="1.6" opacity=".8"/>`
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">
  <rect width="960" height="720" fill="#101211"/>
  <g stroke="#2a2d2b">${Array.from({ length: 30 }, (_, i) => `<line x1="${i * 32}" y1="0" x2="${i * 32}" y2="720"/>`).join('')}${Array.from({ length: 23 }, (_, i) => `<line x1="0" y1="${i * 32}" x2="960" y2="${i * 32}"/>`).join('')}</g>
  <rect x="180" y="180" width="600" height="380" fill="none" stroke="#EFE6D2" stroke-width="2"/>
  <path class="tool" d="${p}" stroke="#E9B96E" stroke-width="1.6" fill="none" opacity=".8"/>
  <g class="bore">${circ}</g>
  <text x="180" y="610" font-family="Special Elite" font-size="18" fill="#8D8778">G01 X120.000 Y45.500 F800 · G02 R14.0</text>
  </svg>`
}

function poster(accent) {
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">
  <rect width="960" height="720" fill="#EFE6D2"/>
  <rect width="960" height="380" fill="${accent}"/>
  <text x="480" y="300" text-anchor="middle" font-family="Josefin Sans" font-weight="100" font-size="230" fill="rgba(0,0,0,.18)" letter-spacing="20">DESIGN</text>
  <circle cx="480" cy="300" r="120" fill="none" stroke="#E9B96E" stroke-width="5"/>
  <path d="M440 470 L800 720 L560 720 Z" fill="rgba(0,0,0,.22)"/>
  <image href="/media/silhouette.webp" x="400" y="190" width="160" height="290" preserveAspectRatio="xMidYMax meet"/>
  <text x="80" y="640" font-family="Tenor Sans" font-size="22" letter-spacing="10" fill="${accent}">CLASSIFIED · BRIEF INCOMING</text>
  </svg>`
}

function redacted(accent) {
  const r = rand(3)
  let g = '<rect width="960" height="720" fill="#151716"/><rect x="220" y="90" width="560" height="560" fill="#EFE6D2" transform="rotate(-4 500 370)"/>'
  g += '<g transform="rotate(-4 500 370)">'
  g += `<text x="260" y="160" font-family="Special Elite" font-size="22" fill="#7A0B10" letter-spacing="4">DOSSIER · TOP SECRET</text>`
  for (let i = 0; i < 16; i++) {
    const y = 200 + i * 26, w = 200 + r() * 260
    g += `<rect x="260" y="${y}" width="${w}" height="12" fill="${r() < 0.4 ? '#0A0A0B' : '#c9bea5'}"/>`
  }
  g += `<rect x="560" y="520" width="180" height="70" fill="none" stroke="${accent}" stroke-width="3" transform="rotate(-10 650 555)"/><text x="580" y="568" font-family="Special Elite" font-size="26" fill="${accent}" transform="rotate(-10 650 555)">PENDING</text>`
  g += '</g>'
  return `<svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">${g}</svg>`
}

export function makeArt(kind, accent) {
  const map = { hex, browser, nodes, toolpath, poster, redacted }
  return (map[kind] || redacted)(accent)
}

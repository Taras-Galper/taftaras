// "From pixels to steel" opening: TARAS is sketched on paper, drafted as a
// blueprint, CNC-cut from an aluminium plate, lifted, set back and enamelled.
// Letter outlines come from scripts/glyphs.py (src/glyphs.json).
import gsap from 'gsap'
import G from './glyphs.json'

const NS = 'http://www.w3.org/2000/svg'

const MARKUP = `
  <div class="forge__layer forge__paper"></div>
  <div class="forge__layer forge__bp"></div>
  <div class="forge__layer forge__metal"></div>
  <svg class="forge__svg" viewBox="-108 -190 1140 560" preserveAspectRatio="xMidYMid meet" role="img" aria-label="TARAS: from pixels to steel. Designer, coder, machinist.">
    <defs>
      <filter id="f-rough1" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>
      <filter id="f-rough2" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="4.5"/></filter>
      <filter id="f-grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <filter id="f-soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
      <pattern id="f-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 3.5H7" stroke="#3a3632" stroke-width="1.1"/></pattern>
      <linearGradient id="f-steel" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="924" y2="200"><stop offset="0" stop-color="#8f969d"/><stop offset=".3" stop-color="#cfd4d8"/><stop offset=".55" stop-color="#868d94"/><stop offset=".8" stop-color="#d9dde0"/><stop offset="1" stop-color="#7d848b"/></linearGradient>
      <linearGradient id="f-enamel" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="200"><stop offset="0" stop-color="#FBF5E6"/><stop offset=".55" stop-color="#EFE6D2"/><stop offset="1" stop-color="#D9CBAA"/></linearGradient>
      <linearGradient id="f-gloss" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="60" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="f-word"><path data-f="clip" clip-rule="evenodd"/></clipPath>
      <mask id="f-paintMask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="600"><rect data-f="paintRect" x="-200" y="-200" width="0" height="600" fill="#fff"/></mask>
    </defs>
    <g data-f="sketch">
      <g data-f="guides" stroke="#7b7468" stroke-width=".8" fill="none" opacity=".55"></g>
      <g data-f="hatch" opacity="0" clip-path="url(#f-word)"><rect x="-20" y="-20" width="980" height="240" fill="url(#f-hatch)" filter="url(#f-rough1)"/></g>
      <g data-f="pencilA" fill="none" stroke="#2c2926" stroke-width="1.7" stroke-linejoin="round" filter="url(#f-rough1)"></g>
      <g data-f="pencilB" fill="none" stroke="#2c2926" stroke-width="1" opacity=".55" filter="url(#f-rough2)" transform="translate(1.6 -1.2)"></g>
    </g>
    <g data-f="bp" opacity="0">
      <g data-f="bpSkel" fill="none" stroke="#a9d4ff" stroke-width="1" stroke-dasharray="14 4 3 4" opacity=".8"></g>
      <g data-f="bpLines" fill="none" stroke="#fff" stroke-width="1.6"></g>
      <g data-f="dims" font-family="'Special Elite', monospace" font-size="15" fill="#e8f3ff" stroke="#e8f3ff" stroke-width="1" opacity="0"></g>
    </g>
    <g data-f="cnc">
      <g data-f="holes" fill="#050506" fill-rule="evenodd" opacity="0"></g>
      <g data-f="toolpath" fill="none" stroke="#5dff86" stroke-width="1.3" stroke-dasharray="6 5" opacity="0"></g>
      <g data-f="kerf" fill="none" stroke="#1b1d20" stroke-width="12" stroke-linejoin="round" opacity=".92"></g>
      <g data-f="kerfLip" fill="none" stroke="#e9eef2" stroke-width="1" opacity="0"></g>
      <g data-f="tool" opacity="0">
        <circle r="26" fill="#ffd9a0" opacity=".22" filter="url(#f-soft)"/>
        <circle r="8.5" fill="#2a2d31"/>
        <g data-f="flutes" stroke="#e6ebef" stroke-width="2.2" stroke-linecap="round"><path d="M0 0L7 -2.5M0 0L-1.4 7.2M0 0L-5.6 -4.8"/></g>
        <circle r="8.5" fill="none" stroke="#f5f7f8" stroke-width="1.2"/>
        <circle r="1.6" fill="#f5f7f8"/>
      </g>
    </g>
    <g data-f="pieces" opacity="0">
      <g data-f="shadow" fill="#000" opacity="0" filter="url(#f-soft)"></g>
      <g data-f="lift">
        <g data-f="extrude"></g>
        <g data-f="rim" fill="#E9B96E" opacity="0"></g>
        <g data-f="face" fill="url(#f-steel)"></g>
        <g data-f="faceGrain" fill="#000" filter="url(#f-grain)" opacity=".25"></g>
        <g data-f="paint" fill="url(#f-enamel)" mask="url(#f-paintMask)"></g>
        <g clip-path="url(#f-word)"><rect data-f="gloss" x="-60" y="-40" width="120" height="300" fill="url(#f-gloss)" transform="translate(-200 0) skewX(-22)" opacity="0"/></g>
      </g>
      <g data-f="titles" text-anchor="middle" opacity="0" font-family="'Josefin Sans', sans-serif" font-weight="600">
        <text x="462" y="-56" font-size="17" letter-spacing="9" fill="#7A0B10">FROM PIXELS TO STEEL</text>
        <text x="462" y="270" font-size="16" letter-spacing="8" fill="#1c1e21">DESIGNER · CODER · MACHINIST</text>
      </g>
    </g>
  </svg>
  <canvas class="forge__fx"></canvas>
  <div class="forge__readout" aria-hidden="true"></div>
  <div class="forge__layer forge__shade"></div>`

// The review cut ran 15.7 s; the site plays the same beats in about 8.6 s.
const OLD = [0, 3.4, 5.9, 10.1, 11.7, 13.6, 15.7]
const NEW = [0, 1.7, 3.0, 5.6, 6.6, 7.6, 8.8]
function T(t) {
  for (let i = 1; i < OLD.length; i++) {
    if (t <= OLD[i]) return NEW[i - 1] + ((t - OLD[i - 1]) / (OLD[i] - OLD[i - 1])) * (NEW[i] - NEW[i - 1])
  }
  return NEW[NEW.length - 1] + (t - OLD[OLD.length - 1])
}
const D = (t, d) => T(t + d) - T(t)

export function buildForge(host) {
  host.insertAdjacentHTML('afterbegin', MARKUP)
  const q = (n) => host.querySelector(`[data-f="${n}"]`)
  const svg = host.querySelector('.forge__svg')
  const mk = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }

  const wordD = G.map((g) => g.outline).join(' ')
  q('clip').setAttribute('d', wordD)

  // 1 sketch
  const guides = [0, 100, 140, 200].map((y) => mk(q('guides'), 'path', { d: `M-70 ${y}H994` }))
  G.forEach((g) => guides.push(mk(q('guides'), 'path', { d: `M${g.x0} -26V226M${g.x1} -26V226`, opacity: '.6' })))
  const pA = G.map((g) => mk(q('pencilA'), 'path', { d: g.outline }))
  const pB = G.map((g) => mk(q('pencilB'), 'path', { d: g.outline }))

  // 2 blueprint
  const bpL = G.map((g) => mk(q('bpLines'), 'path', { d: g.outline }))
  G.forEach((g) => mk(q('bpSkel'), 'path', { d: g.skel }))
  const dims = q('dims')
  const line = (x1, y1, x2, y2) => mk(dims, 'path', { d: `M${x1} ${y1}L${x2} ${y2}`, fill: 'none' })
  const arrow = (x, y, a) => mk(dims, 'path', { d: 'M0 0L-11 -4L-11 4Z', transform: `translate(${x} ${y}) rotate(${a})`, stroke: 'none' })
  const label = (x, y, t, anchor = 'middle', size = 15) => { const e = mk(dims, 'text', { x, y, 'text-anchor': anchor, stroke: 'none', 'font-size': size }); e.textContent = t; return e }
  line(0, -14, 0, -78); line(924, -14, 924, -78); line(0, -66, 924, -66); arrow(0, -66, 180); arrow(924, -66, 0); label(462, -74, '924.0')
  line(-14, 0, -70, 0); line(-14, 200, -70, 200); line(-58, 0, -58, 200); arrow(-58, 0, -90); arrow(-58, 200, 90)
  label(-66, 104, '200.0').setAttribute('transform', 'rotate(-90 -66 104)')
  line(87, 168, 128, 238); line(128, 238, 210, 238); label(132, 232, 'THK 24.0', 'start', 13)
  line(522, 48, 590, -24); line(590, -24, 660, -24); label(594, -30, 'R 50.0', 'start', 13)
  mk(dims, 'rect', { x: 694, y: 262, width: 300, height: 74, fill: 'none' })
  line(694, 286, 994, 286); line(860, 286, 860, 336); line(694, 311, 994, 311)
  label(702, 280, 'TARAS · LETTERFORM', 'start', 14); label(702, 304, 'DWG 001', 'start', 13); label(868, 304, 'SCALE 1:1', 'start', 13)
  label(702, 329, 'MATL  AL 6061-T6', 'start', 13); label(868, 329, 'SHEET 1 / 1', 'start', 13)

  // 3 cnc
  G.forEach((g) => mk(q('toolpath'), 'path', { d: g.path }))
  const kerf = G.map((g) => mk(q('kerf'), 'path', { d: g.path }))
  const lip = G.map((g) => mk(q('kerfLip'), 'path', { d: g.path }))
  G.forEach((g) => mk(q('holes'), 'path', { d: g.path }))
  const lens = kerf.map((p) => p.getTotalLength())
  const total = lens.reduce((a, b) => a + b, 0)
  const dash = (els, ls) => els.forEach((e, i) => { const l = ls ? ls[i] : e.getTotalLength(); e.style.strokeDasharray = `${l} ${l + 2}`; e.style.strokeDashoffset = l })
  dash(pA); dash(pB); dash(bpL); dash(guides); dash(kerf, lens); dash(lip, lens)

  // 4-6 pieces
  const ext = []
  for (let i = 9; i >= 1; i--) ext.push(mk(q('extrude'), 'path', { d: wordD, 'fill-rule': 'evenodd', transform: `translate(${i * 0.55} ${i * 1.1})`, fill: '#2c3035' }))
  for (const n of ['shadow', 'face', 'faceGrain', 'paint']) mk(q(n), 'path', { d: wordD, 'fill-rule': 'evenodd' })
  mk(q('rim'), 'path', { d: wordD, 'fill-rule': 'evenodd', stroke: '#E9B96E', 'stroke-width': '3' })

  // frame: a tighter crop on phones
  const frame = () => svg.setAttribute('viewBox', window.innerWidth < 600 ? '-120 -150 1164 480' : '-108 -190 1140 560')
  frame()

  // particles: chips, sparks and paint mist
  const cv = host.querySelector('.forge__fx'), cx = cv.getContext('2d')
  let parts = [], DPR = 1, raf = 0
  const fit = () => { DPR = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.clientWidth * DPR; cv.height = cv.clientHeight * DPR }
  const onResize = () => { fit(); frame() }
  fit(); window.addEventListener('resize', onResize)
  const toLocal = (x, y) => { const m = svg.getScreenCTM(), r = cv.getBoundingClientRect(); return { x: m.a * x + m.e - r.left, y: m.d * y + m.f - r.top, k: m.a } }
  const draw = () => {
    raf = 0
    cx.setTransform(DPR, 0, 0, DPR, 0, 0)
    cx.clearRect(0, 0, cv.width, cv.height)
    parts = parts.filter((p) => p.life > 0)
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.985; p.life -= p.decay
      cx.globalAlpha = Math.max(0, p.life)
      if (p.len) {
        cx.strokeStyle = `rgb(${p.c})`; cx.lineWidth = p.glow ? 1.6 : 1.2
        cx.shadowBlur = p.glow ? 8 : 0; cx.shadowColor = `rgb(${p.c})`
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * p.len * 0.3, p.y - p.vy * p.len * 0.3); cx.stroke()
      } else {
        cx.shadowBlur = 0; cx.fillStyle = `rgb(${p.c})`
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill()
      }
    }
    cx.globalAlpha = 1
    if (parts.length) raf = requestAnimationFrame(draw)
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw) }
  let live = true // only emit while playing forward, not when jumping to the end
  function chips(x, y) {
    const s = toLocal(x, y)
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 5) * s.k, hot = Math.random() < 0.35
      parts.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5 * s.k, g: 0.25 * s.k, life: 1, decay: 0.02 + Math.random() * 0.03, len: (2 + Math.random() * 4) * s.k, c: hot ? '255,190,110' : '225,231,236', glow: hot })
    }
    kick()
  }
  function mist(x, y0, y1) {
    for (let i = 0; i < 6; i++) {
      const s = toLocal(x + (Math.random() - 0.3) * 24, y0 + Math.random() * (y1 - y0))
      parts.push({ x: s.x, y: s.y, vx: (1 + Math.random() * 3) * s.k, vy: (Math.random() - 0.5) * 1.5 * s.k, g: 0.02 * s.k, life: 0.8, decay: 0.03 + Math.random() * 0.03, len: 0, r: (0.6 + Math.random() * 1.8) * s.k, c: '239,230,210' })
    }
    kick()
  }

  // cnc progress
  const ro = host.querySelector('.forge__readout'), tool = q('tool'), flutes = q('flutes')
  const cut = { p: 0 }
  let lastLine = 0
  function renderCut() {
    let d = cut.p * total, x = 0, y = 0, active = -1
    kerf.forEach((k, i) => {
      const done = Math.max(0, Math.min(lens[i], d))
      k.style.strokeDashoffset = lens[i] - done
      lip[i].style.strokeDashoffset = lens[i] - done
      if (active < 0 && d < lens[i]) { active = i; const pt = k.getPointAtLength(done); x = pt.x; y = pt.y }
      d -= lens[i]
    })
    if (active < 0) { const pt = kerf[kerf.length - 1].getPointAtLength(0); x = pt.x; y = pt.y; active = kerf.length - 1 }
    tool.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
    flutes.setAttribute('transform', `rotate(${(cut.p * 36000) % 360})`)
    const ln = Math.floor(cut.p * 2400)
    if (cut.p > 0 && cut.p < 1) {
      ro.textContent = `O1001  TARAS · AL 6061\nT03 Ø12 FLAT END MILL\nS12000 M03   F2400\nN${String(1000 + ln).padStart(5, '0')} G01 X${(x / 4).toFixed(3)} Y${(-y / 4).toFixed(3)}\nZ-6.000   LETTER ${active + 1}/${G.length}  ${Math.round(cut.p * 100)}%`
      if (live && ln !== lastLine) chips(x, y)
    }
    lastLine = ln
  }
  const sweep = { x: -60 }
  let lastSweep = -60
  function renderPaint() {
    q('paintRect').setAttribute('width', sweep.x + 200)
    if (live && sweep.x !== lastSweep && sweep.x > -10 && sweep.x < 940) mist(sweep.x, -6, 206)
    lastSweep = sweep.x
  }

  // timeline, written in the review cut's seconds and compressed by T()
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' }, onUpdate: () => { renderCut(); renderPaint() } })
  const at = (target, vars, t) => { if (vars.duration != null) vars.duration = D(t, vars.duration); return tl.to(target, vars, T(t)) }
  const els = (...n) => n.map(q)
  const bpBg = host.querySelector('.forge__bp'), metal = host.querySelector('.forge__metal')

  at(guides, { strokeDashoffset: 0, duration: 0.7, stagger: 0.02, ease: 'power1.out' }, 0)
  pA.forEach((p, i) => at(p, { strokeDashoffset: 0, duration: 0.9, ease: 'power1.inOut' }, 0.45 + i * 0.38))
  pB.forEach((p, i) => at(p, { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut' }, 0.85 + i * 0.36))
  at(q('hatch'), { opacity: 0.32, duration: 0.7 }, 2.6)

  at(bpBg, { clipPath: 'circle(150% at 12% 88%)', duration: 1.1, ease: 'power2.in' }, 3.4)
  at(q('sketch'), { opacity: 0, duration: 0.6 }, 3.9)
  at(q('bp'), { opacity: 1, duration: 0.3 }, 3.8)
  at(bpL, { strokeDashoffset: 0, duration: 0.9, stagger: 0.1, ease: 'power1.inOut' }, 3.85)
  at(q('bpSkel'), { opacity: 0.8, duration: 0.5 }, 4.6)
  at(q('dims'), { opacity: 1, duration: 0.6 }, 4.8)

  at(metal, { opacity: 1, duration: 0.6 }, 5.9)
  at(q('bp'), { opacity: 0, duration: 0.5 }, 6.0)
  at(q('toolpath'), { opacity: 0.85, duration: 0.4 }, 6.1)
  at(ro, { opacity: 1, duration: 0.3 }, 6.2)
  at(tool, { opacity: 1, duration: 0.25 }, 6.3)
  at(q('kerfLip'), { opacity: 0.35, duration: 0.3 }, 6.4)
  at(cut, { p: 1, duration: 3.3, ease: 'none' }, 6.45)
  at(tool, { opacity: 0, duration: 0.25 }, 9.8)
  at(els('toolpath'), { opacity: 0, duration: 0.35 }, 9.8)
  at(ro, { opacity: 0, duration: 0.35 }, 9.8)

  tl.set(els('pieces', 'holes'), { opacity: 1 }, T(10.1))
  at(q('lift'), { y: -16, x: -4, scale: 1.03, transformOrigin: '50% 50%', duration: 0.8, ease: 'power3.out' }, 10.15)
  at(q('shadow'), { opacity: 0.55, x: 10, y: 22, duration: 0.8, ease: 'power3.out' }, 10.15)
  at(q('lift'), { y: 0, x: 0, scale: 1, duration: 0.5, ease: 'power3.in' }, 10.95)
  at(q('shadow'), { opacity: 0.3, x: 3, y: 5, duration: 0.5, ease: 'power3.in' }, 10.95)
  at(q('lift'), { keyframes: { y: [0, -2.5, 0] }, duration: 0.22, ease: 'power1.out' }, 11.45)
  at(q('kerfLip'), { opacity: 0.15, duration: 0.4 }, 11.3)

  tl.fromTo(metal, { filter: 'brightness(1)' }, { filter: 'brightness(0.86)', duration: D(11.7, 1.2), immediateRender: false }, T(11.7))
  at(els('kerf', 'kerfLip', 'holes'), { opacity: 0, duration: 1.2, ease: 'power1.inOut' }, 11.9)
  at(sweep, { x: 1000, duration: 1.5, ease: 'power1.inOut' }, 11.75)
  at(ext, { fill: '#6d4f1f', duration: 1.2, stagger: 0.02 }, 11.9)
  at(q('rim'), { opacity: 1, duration: 0.8 }, 12.4)
  at(q('faceGrain'), { opacity: 0.08, duration: 1 }, 12.2)

  tl.set(q('gloss'), { opacity: 1 }, T(13.6))
  tl.fromTo(q('gloss'), { attr: { transform: 'translate(-160 0) skewX(-22)' } }, { attr: { transform: 'translate(1100 0) skewX(-22)' }, duration: D(13.6, 1.1), ease: 'power2.inOut' }, T(13.6))
  at(q('titles'), { opacity: 1, duration: 0.9 }, 14.2)

  return {
    tl,
    play() { live = true; tl.play() },
    // jump straight to the finished plate (skip, or a returning visitor)
    finish() { live = false; tl.progress(1); parts = [] },
    destroy() { tl.kill(); window.removeEventListener('resize', onResize); if (raf) cancelAnimationFrame(raf) },
  }
}

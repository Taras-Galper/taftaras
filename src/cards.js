// Projects as a deck of cards.
// For each project a stack of cards flies at the viewer and disperses with
// depth-of-field blur, one card sticks to the screen and presents the project,
// and on further scroll it slides down out of view before the next stack.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { makeArt } from './art.js'
import { cardFace, cardBack, suitColor, suitGlyph } from './deckart.js'

const SUITS = ['♠', '♥', '♦', '♣']
const SUIT_KEYS = ['S', 'H', 'D', 'C']
const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8']
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function buildDeck(host, files) {
  const projects = []
  files.forEach((file) => file.missions.forEach((m, mi) => projects.push({ file, m, mi })))
  const total = projects.length

  host.className = 'deck'
  host.innerHTML = `
    <div class="deck__stage">
      <div class="deck__glow"></div>
      <div class="deck__flyers"></div>
      <div class="deck__cards"></div>
      <div class="deck__chapter small"><b></b><span></span></div>
      <div class="deck__progress"><b>01</b> / ${String(total).padStart(2, '0')}</div>
      <div class="deck__hint small">Scroll</div>
      <div class="letterbox"></div>
    </div>`

  const cards = host.querySelector('.deck__cards')
  projects.forEach(({ file, m, mi }, i) => {
    const art = m.image ? `<img src="${esc(m.image)}" alt="${esc(m.name)}" loading="lazy" />` : makeArt(m.art, file.accent)
    const sk = SUIT_KEYS[i % 4]
    const suit = suitGlyph[sk]
    const rank = RANKS[mi % RANKS.length]
    const el = document.createElement('article')
    el.className = 'pcard'
    el.style.setProperty('--accent', file.accent)
    el.style.setProperty('--suit', suitColor(sk))
    el.style.setProperty('--back', cardBack(file.accent))
    el.style.setProperty('--stamp', m.placeholder ? '#8D8778' : '#C2410C')
    el.innerHTML = `
      <div class="pcard__face pcard__back"></div>
      <div class="pcard__face pcard__front">
        <span class="pip">${rank}<i>${suit}</i></span>
        <span class="pip pip--b">${rank}<i>${suit}</i></span>
        <span class="pcard__sheen"></span>
        <div class="pcard__art">${art}</div>
        <div class="pcard__body">
          <div class="pcard__num">File ${file.id} · ${esc(file.cover)} · Mission ${String(mi + 1).padStart(2, '0')}</div>
          <h3 class="pcard__name caps">${esc(m.name)}</h3>
          <div class="pcard__tag small">${esc(m.tagline)}</div>
          <p class="pcard__text" data-text="${esc(m.text)}">${esc(m.text.replace(/\S/g, '█'))}</p>
          <dl class="pcard__meta">${m.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          ${m.link ? `<a class="pcard__link small" href="${esc(m.link)}" target="_blank" rel="noopener">Open file →</a>` : ''}
          <div class="stamp">${m.placeholder ? 'Pending' : 'Declassified'}</div>
        </div>
      </div>`
    cards.appendChild(el)
  })
  return projects
}

function makeFlyers(host, n, files) {
  // flyers share the 3D container with the project cards so they depth-sort together
  const box = host.querySelector('.deck__cards')
  const ranks = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
  const backs = files.map((f) => cardBack(f.accent))
  const out = []
  for (let i = 0; i < n; i++) {
    const f = document.createElement('div')
    f.className = 'flyer'
    f.innerHTML = '<i class="flyer__face"></i><i class="flyer__back"></i>'
    f.firstChild.style.backgroundImage = cardFace(ranks[(i * 5) % ranks.length], SUIT_KEYS[i % 4])
    f.lastChild.style.backgroundImage = backs[0]
    box.appendChild(f)
    out.push(f)
  }
  return out
}

// Typewriter-decode the redacted text when a card lands
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*'
function decode(el) {
  if (el.dataset.done) return
  el.dataset.done = '1'
  const text = el.dataset.text
  const o = { p: 0 }
  gsap.to(o, {
    p: 1, duration: 1.6, ease: 'none',
    onUpdate() {
      const n = Math.floor(o.p * text.length)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        s += i < n || ch === ' ' ? ch : i < n + 12 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : '█'
      }
      el.textContent = s
    },
  })
}

export function animateDeck(host, projects, files, { desktop, reduce }) {
  const stage = host.querySelector('.deck__stage')
  const pcards = [...host.querySelectorAll('.pcard')]
  const chapterB = host.querySelector('.deck__chapter b')
  const chapterS = host.querySelector('.deck__chapter span')
  const progress = host.querySelector('.deck__progress b')

  let chapter = -1
  const setChapter = (i) => {
    if (i === chapter) return
    chapter = i
    const { file } = projects[i]
    chapterB.textContent = `File ${file.id} · ${file.cover}`
    chapterS.textContent = file.intro
    progress.textContent = String(i + 1).padStart(2, '0')
    stage.style.setProperty('--accent', file.accent)
  }
  setChapter(0)

  if (reduce) {
    host.classList.add('is-static')
    pcards.forEach((c) => { const t = c.querySelector('.pcard__text'); t.textContent = t.dataset.text })
    return () => {}
  }

  const N = desktop ? 80 : 45
  const flyers = makeFlyers(host, N, files)
  const rnd = gsap.utils.random
  const vw = window.innerWidth, vh = window.innerHeight

  gsap.set(flyers, { xPercent: -50, yPercent: -50, z: -3200, '--o': 0 })
  gsap.set(pcards, { xPercent: -50, yPercent: -50, z: -3200, '--o': 0, '--lift': 1 })

  // size of the presenting card when it sits inside the deck
  const fw = flyers[0].offsetWidth, fh = flyers[0].offsetHeight
  const inDeck = pcards.map((c) => {
    const w = c.offsetWidth, h = c.offsetHeight
    const turn = w > h // landscape card lies sideways in the deck
    return { rot: turn ? 90 : 0, scale: (turn ? fh / w : fh / h) * 1.02 }
  })
  const MID = Math.floor(flyers.length / 2)
  const GAP = 0.7 // px between cards in the deck

  const STEP = 3 // timeline units per project
  // where each card rests in full view, as progress through the pinned deck
  const per = 1 / projects.length
  const rest = projects.map((_, i) => i * per + per * (1.85 / STEP))
  const stops = [0, ...rest, 1]
  // phones: remember where a swipe began, so one swipe moves exactly one card
  let fromP = 0
  const onScrollStart = () => { if (tl.scrollTrigger) fromP = tl.scrollTrigger.progress }
  if (!desktop) ScrollTrigger.addEventListener('scrollStart', onScrollStart)
  const nearest = (v) => stops.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(stops[best] - v) ? i : best), 0)
  const snap = window.__noSnap ? false : desktop
    ? { snapTo: (v) => rest[Math.min(projects.length - 1, Math.floor(v / per))], duration: { min: 0.3, max: 0.9 }, delay: 0.15, ease: 'power2.inOut' }
    : {
        snapTo: (v) => {
          const cur = nearest(fromP)
          if (Math.abs(v - fromP) < 0.004) return stops[cur]
          return stops[Math.max(0, Math.min(stops.length - 1, cur + (v > fromP ? 1 : -1)))]
        },
        duration: { min: 0.35, max: 0.8 }, delay: 0.05, ease: 'power2.inOut', inertia: false,
      }
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: host,
      start: 'top top',
      end: `+=${projects.length * (desktop ? 220 : 180)}%`,
      pin: stage,
      scrub: desktop ? 0.8 : 0.5,
      snap,
    },
  })

  projects.forEach((p, i) => {
    const t = i * STEP
    const card = pcards[i]
    const d = inDeck[i]
    const back = cardBack(p.file.accent)
    const tumble = { rx: rnd(15, 30), rz: rnd(-25, -10), ex: rnd(-12, -4), ez: rnd(4, 12), dx: rnd(-60, 60), dy: rnd(-30, 30) }
    const BURST = 0.62

    // deck backs take this file's colour
    tl.call(() => flyers.forEach((f) => (f.lastChild.style.backgroundImage = back)), null, t + 0.001)

    // 1. a tight deck flies in out of the dark, face down, slowly tumbling
    flyers.forEach((f, k) => {
      const off = (k - MID) * GAP
      tl.fromTo(f,
        { x: tumble.dx + rnd(-2, 2), y: tumble.dy + rnd(-2, 2), z: -3200 + off, rotation: tumble.rz + rnd(-1.5, 1.5), rotationX: tumble.rx, rotationY: 180, '--o': 0, '--blur': desktop ? '6px' : '0px' },
        { x: rnd(-2, 2), y: rnd(-2, 2), z: -650 + off, rotation: tumble.ez + rnd(-1.5, 1.5), rotationX: tumble.ex, rotationY: 180, '--o': 1, '--blur': '0px', duration: BURST, ease: 'power2.out', immediateRender: false },
        t)
    })
    tl.fromTo(card,
      { x: tumble.dx, y: tumble.dy, z: -3200, rotation: d.rot + tumble.rz, rotationX: tumble.rx, rotationY: 180, scale: d.scale, '--o': 0, '--lift': 1 },
      { x: 0, y: 0, z: -650, rotation: d.rot + tumble.ez, rotationX: tumble.ex, rotationY: 180, scale: d.scale, '--o': 1, duration: BURST, ease: 'power2.out', immediateRender: false },
      t)

    // 2. the deck bursts: cards spin past the viewer, out of focus as they come close
    flyers.forEach((f, k) => {
      const ang = rnd(0, Math.PI * 2), rad = rnd(0.45, 1.2)
      tl.to(f, {
        keyframes: {
          z: [-650 + (k - MID) * GAP, 250, 1400],
          x: [0, Math.cos(ang) * vw * rad * 0.55, Math.cos(ang) * vw * rad * 1.15],
          y: [0, Math.sin(ang) * vh * rad * 0.55, Math.sin(ang) * vh * rad * 1.15],
          '--blur': desktop ? ['0px', '6px', '24px'] : ['0px', '0px', '0px'],
          '--o': [1, 1, 1, 0],
        },
        rotation: `+=${rnd(-220, 220)}`, rotationX: rnd(-60, 60), rotationY: 180 + rnd(160, 380) * (Math.random() < 0.5 ? -1 : 1),
        duration: 1.25, ease: 'none', easeEach: 'power2.out', immediateRender: false,
      }, t + BURST + Math.abs(k - MID) * 0.004 + Math.random() * 0.05)
    })

    // 3. the presenting card shoots out of the middle of the deck and sticks to the glass
    tl.to(card, { z: 0, x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 0, scale: 1.06, duration: 0.5, ease: 'power3.out' }, t + BURST + 0.12)
    tl.to(card, { '--lift': 0, duration: 0.12, ease: 'power2.in' }, t + BURST + 0.52)
    tl.to(card, { scale: 1, duration: 0.18, ease: 'back.out(3)' }, t + BURST + 0.62)
    tl.fromTo(card, { rotation: 0 }, { keyframes: { rotation: [0, -1.4, 0.6, 0] }, duration: 0.25, immediateRender: false }, t + BURST + 0.62)

    tl.from(card.querySelectorAll('.pcard__name, .pcard__tag, .pcard__meta > div, .pcard__link'), { autoAlpha: 0, y: 18, stagger: 0.04, duration: 0.3, immediateRender: false }, t + 1.25)
    tl.fromTo(card.querySelector('.stamp'), { scale: 2.4, autoAlpha: 0, rotation: -20 }, { scale: 1, autoAlpha: 0.9, rotation: -9, duration: 0.15, ease: 'back.out(3)', immediateRender: false }, t + 1.65)
    tl.call(() => decode(card.querySelector('.pcard__text')), null, t + 1.3)

    // 4. hold, then it peels off the glass and slides down out of view
    if (i < projects.length - 1) {
      tl.to(card, { '--lift': 1, duration: 0.15 }, t + 2.3)
      tl.to(card, { y: vh * 1.2, rotation: 7, rotationX: -18, duration: 0.7, ease: 'power2.in' }, t + 2.32)
    } else {
      tl.to({}, { duration: 0.6 }, t + 2.3)
    }
  })

  // chapter label and counter follow the scroll position both ways
  tl.eventCallback('onUpdate', () => setChapter(Math.max(0, Math.min(projects.length - 1, Math.floor((tl.time() - 0.62) / STEP)))))

  return () => { flyers.forEach((f) => f.remove()); ScrollTrigger.removeEventListener('scrollStart', onScrollStart) }
}

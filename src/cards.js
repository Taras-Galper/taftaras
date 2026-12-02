// Projects as a deck of cards.
// For each project a stack of cards flies at the viewer and disperses with
// depth-of-field blur, one card sticks to the screen and presents the project,
// and on further scroll it slides down out of view before the next stack.
import gsap from 'gsap'
import { makeArt } from './art.js'

const SUITS = ['♠', '♥', '♦', '♣']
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
    const suit = SUITS[i % 4]
    const el = document.createElement('article')
    el.className = 'pcard'
    el.style.setProperty('--accent', file.accent)
    el.style.setProperty('--stamp', m.placeholder ? '#8D8778' : '#C2410C')
    el.innerHTML = `
      <div class="pcard__face pcard__back"><span>${suit}</span></div>
      <div class="pcard__face pcard__front">
        <span class="pip">${file.id}<i>${suit}</i></span>
        <span class="pip pip--b">${file.id}<i>${suit}</i></span>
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
  const box = host.querySelector('.deck__flyers')
  const out = []
  for (let i = 0; i < n; i++) {
    const f = document.createElement('div')
    const back = i % 3 === 0
    const file = files[i % files.length]
    f.className = 'flyer' + (back ? ' flyer--back' : '')
    f.style.setProperty('--accent', file.accent)
    f.innerHTML = back ? '' : `<span>${SUITS[i % 4]}</span>`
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

  const setChapter = (i) => {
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

  const N = desktop ? 16 : 9
  const flyers = makeFlyers(host, N, files)
  const rnd = gsap.utils.random
  const vw = window.innerWidth, vh = window.innerHeight

  gsap.set(flyers, { xPercent: -50, yPercent: -50, z: -3000, autoAlpha: 0 })
  gsap.set(pcards, { xPercent: -50, yPercent: -50, z: -2600, rotationY: 180, autoAlpha: 0 })

  const STEP = 3 // timeline units per project
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: host,
      start: 'top top',
      end: `+=${projects.length * (desktop ? 220 : 180)}%`,
      pin: stage,
      scrub: 0.8,
      snap: desktop && !window.__noSnap ? { snapTo: (v) => {
        // rest on each card's "presenting" moment
        const per = 1 / projects.length
        const idx = Math.min(projects.length - 1, Math.floor(v / per))
        return idx * per + per * (1.75 / STEP)
      }, duration: { min: 0.3, max: 0.9 }, delay: 0.15, ease: 'power2.inOut' } : false,
    },
  })

  projects.forEach((p, i) => {
    const t = i * STEP
    const card = pcards[i]

    // 1. the stack flies at the viewer and disperses, out of focus as it passes
    flyers.forEach((f, k) => {
      const ang = rnd(0, Math.PI * 2), rad = rnd(0.35, 1.1)
      tl.fromTo(f,
        { x: rnd(-40, 40), y: rnd(-30, 30), z: -3000, rotation: rnd(-30, 30), rotationX: rnd(-20, 20), autoAlpha: 0, filter: 'blur(8px)' },
        {
          keyframes: {
            z: [-3000, -900, 1200],
            x: [0, Math.cos(ang) * vw * rad * 0.35, Math.cos(ang) * vw * rad * 1.1],
            y: [0, Math.sin(ang) * vh * rad * 0.35, Math.sin(ang) * vh * rad * 1.1],
            filter: desktop ? ['blur(8px)', 'blur(0px)', 'blur(22px)'] : ['blur(0px)', 'blur(0px)', 'blur(0px)'],
            autoAlpha: [0, 1, 1, 0],
          },
          rotation: `+=${rnd(-160, 160)}`, rotationX: rnd(-50, 50), rotationY: rnd(-40, 40),
          duration: 1.2, immediateRender: false,
        },
        t + k * 0.025)
    })

    // 2. one card comes through the stack and sticks to the screen
    if (i > 0) tl.call(setChapter, [i], t + 0.6)
    tl.fromTo(card,
      { z: -2600, rotationY: 180, rotation: -8, y: 0 },
      { z: 0, rotationY: 0, rotation: 0, duration: 0.9, ease: 'power3.out', immediateRender: false },
      t + 0.45)
    tl.fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: false }, t + 0.45)
    tl.from(card.querySelectorAll('.pcard__name, .pcard__tag, .pcard__meta > div, .pcard__link'), { autoAlpha: 0, y: 18, stagger: 0.04, duration: 0.3, immediateRender: false }, t + 1.15)
    tl.fromTo(card.querySelector('.stamp'), { scale: 2.4, autoAlpha: 0, rotation: -20 }, { scale: 1, autoAlpha: 0.9, rotation: -9, duration: 0.15, ease: 'back.out(3)', immediateRender: false }, t + 1.55)
    tl.call(() => decode(card.querySelector('.pcard__text')), null, t + 1.2)

    // 3. hold, then slide down out of view (the last card stays for the finale)
    if (i < projects.length - 1) {
      tl.to(card, { y: vh * 1.15, rotation: 7, duration: 0.7, ease: 'power2.in' }, t + 2.3)
    } else {
      tl.to({}, { duration: 0.6 }, t + 2.3)
    }
  })

  return () => { flyers.forEach((f) => f.remove()) }
}

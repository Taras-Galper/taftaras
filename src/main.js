import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { files } from './data.js'
import { makeArt } from './art.js'
import { toggleSound } from './sound.js'

gsap.registerPlugin(ScrollTrigger)

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const isDesktop = () => window.matchMedia('(min-width: 761px)').matches
const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]

/* ---------------- smooth scroll ---------------- */
let lenis
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')
    if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { duration: 1.6 }) }
  }))
}

/* ---------------- spiral tunnel ---------------- */
function tunnel(canvas) {
  const c = canvas.getContext('2d')
  let w, h, dpr, running = true, rot = 0
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = w * dpr; canvas.height = h * dpr
  }
  size(); window.addEventListener('resize', size)
  const draw = () => {
    if (!running) return
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, w, h)
    const cx = w / 2, cy = h * 0.46, scale = Math.max(w, h) / 1270
    for (let i = 0; i < 70; i++) {
      const r = (40 + i * i * 0.55) * scale
      const gold = i % 9 === 4
      c.save(); c.translate(cx, cy); c.rotate(((i * 7.5 + rot * (1 + i * 0.01)) * Math.PI) / 180)
      c.beginPath(); c.ellipse(0, 0, r * 1.25, r, 0, 0, Math.PI * 2)
      c.strokeStyle = gold ? 'rgba(233,185,110,.7)' : 'rgba(79,138,92,.3)'
      c.lineWidth = gold ? 2 : 0.9
      c.stroke(); c.restore()
    }
    if (!reduce) rot += 0.12
    requestAnimationFrame(draw)
  }
  draw()
  return { stop: () => (running = false), start: () => { if (!running) { running = true; draw() } } }
}

/* ---------------- decode text effect ---------------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*'
function decode(el, text, dur = 1.4) {
  if (reduce) { el.textContent = text; return }
  const o = { p: 0 }
  gsap.to(o, {
    p: 1, duration: dur, ease: 'none',
    onUpdate() {
      const n = Math.floor(o.p * text.length)
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (i < n || ch === ' ') out += ch
        else if (i < n + 14) out += GLYPHS[(Math.random() * GLYPHS.length) | 0]
        else out += '█'
      }
      el.textContent = out
    },
  })
}

/* ---------------- build missions from data ---------------- */
const host = $('#missions')
let missionNo = 0
const total = files.reduce((a, f) => a + f.missions.length, 0)
files.forEach((file, fi) => {
  const intro = document.createElement('section')
  intro.className = 'file-intro' + (fi % 2 === 0 ? ' is-light' : '')
  intro.style.setProperty('--accent', file.accent)
  const suits = ['♠', '♥', '♦', '♣']
  intro.innerHTML = `
    <div class="cards">${Array.from({ length: 9 }, (_, i) => `<div class="card ${i % 3 === 0 ? 'back' : ''}">${i % 3 === 0 ? '' : suits[i % 4]}</div>`).join('')}</div>
    <div class="file-intro__cover small">Cover identity · ${file.cover}</div>
    <div class="file-intro__num caps">File ${file.id}</div>
    <div class="file-intro__label"><p>${file.intro}</p></div>`
  host.appendChild(intro)

  file.missions.forEach((m, mi) => {
    missionNo++
    const sec = document.createElement('section')
    sec.className = 'mission'
    sec.style.setProperty('--accent', file.accent)
    sec.style.setProperty('--stamp', m.placeholder ? '#8D8778' : 'var(--ember)')
    const art = m.image ? `<img src="${m.image}" alt="${m.name}" loading="lazy" />` : makeArt(m.art, file.accent)
    sec.innerHTML = `
      <div class="mission__art">${art}</div>
      <div class="mission__file">
        <div class="mission__num"><i></i>File ${file.id} · ${file.cover} · Mission ${String(mi + 1).padStart(2, '0')}</div>
        <h3 class="mission__name caps">${m.name}</h3>
        <div class="mission__tag small">${m.tagline}</div>
        <p class="mission__text" data-text="${m.text.replace(/"/g, '&quot;')}">${m.text.replace(/\S/g, '█')}</p>
        <dl class="mission__meta">${m.meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${m.link ? `<a class="mission__link small" href="${m.link}" target="_blank" rel="noopener">Open file →</a>` : ''}
      </div>
      <div class="stamp">${m.placeholder ? 'Pending' : 'Declassified'}</div>
      <div class="mission__progress"><b>${String(missionNo).padStart(2, '0')}</b> / ${String(total).padStart(2, '0')}</div>
      <div class="letterbox"></div>`
    host.appendChild(sec)
  })
})

/* ---------------- intro ---------------- */
const introEl = $('#intro')
const seen = (() => { try { return localStorage.getItem('tt-intro-seen') === '1' } catch { return false } })()
const tun1 = tunnel($('#tunnel'))
const tun2 = tunnel($('#tunnel2'))

function finishIntro(fast) {
  try { localStorage.setItem('tt-intro-seen', '1') } catch {}
  document.body.classList.remove('is-intro')
  document.documentElement.classList.add('is-ready')
  gsap.to(introEl, {
    autoAlpha: 0, duration: fast ? 0.4 : 1.1, ease: 'power2.inOut',
    onComplete: () => { introEl.remove(); tun1.stop() },
  })
  lenis && lenis.start()
  heroIn()
}

function playIntro() {
  document.body.classList.add('is-intro')
  lenis && lenis.stop()
  const letters = $$('.intro__title span')
  const tl = gsap.timeline({ onComplete: () => finishIntro(false) })
  tl.set(['.intro__ring', '.intro__man', '.intro__pitch', '.intro__roles span', '.intro__roles i', '#tunnel'], { autoAlpha: 0 })
    .set(letters, { autoAlpha: 0, letterSpacing: 0 })
    .to('#tunnel', { autoAlpha: 1, duration: 1.6, ease: 'power1.in' }, 0.3)
    .fromTo('.intro__ring', { scale: 0.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.4, ease: 'expo.out' }, 1.2)
    .fromTo('.intro__man', { autoAlpha: 0, y: 60, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.8, ease: 'power3.out' }, 1.7)
    .fromTo(letters, { autoAlpha: 0, y: 40, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.12, ease: 'power3.out' }, 2.7)
    .fromTo('.intro__title', { letterSpacing: '0em' }, { letterSpacing: '.18em', duration: 2.4, ease: 'power2.out' }, 2.7)
    .to('.intro__pitch', { autoAlpha: 1, duration: 0.8 }, 4)
    .to(['.intro__roles span', '.intro__roles i'], { autoAlpha: 1, duration: 0.25, stagger: 0.22 }, 4.4)
    .to({}, { duration: 1.3 })
  $('#skip').addEventListener('click', () => { tl.kill(); finishIntro(true) })
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.contains(introEl)) { tl.kill(); finishIntro(true) } }, { once: true })
}

function heroIn() {
  if (reduce) return
  gsap.from('.hero__ring', { scale: 0.85, autoAlpha: 0, duration: 1.2, ease: 'expo.out' })
  gsap.from('.hero__title', { autoAlpha: 0, letterSpacing: '0.3em', duration: 1.4, ease: 'power3.out' })
}

if (reduce || seen) {
  introEl.remove(); tun1.stop()
  document.documentElement.classList.add('is-ready')
  heroIn()
} else {
  playIntro()
}

/* ---------------- scroll scenes ---------------- */
const mm = gsap.matchMedia()

mm.add({ desktop: '(min-width: 761px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
  const { desktop, motion } = ctx.conditions
  if (!motion) return

  // Hero: ring and man recede as you scroll away
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__man', { yPercent: 12, scale: 1.08, ease: 'none' }, 0)
    .to('.hero__title', { yPercent: -60, autoAlpha: 0, ease: 'none' }, 0)
    .to('.hero__ring', { scale: 1.6, autoAlpha: 0, ease: 'none' }, 0)

  // Hero tunnel only runs while visible
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? tun2.start() : tun2.stop()) })

  // Briefing lineup
  const agents = $$('.agent')
  const bt = gsap.timeline({
    scrollTrigger: desktop
      ? { trigger: '.briefing', start: 'top top', end: '+=120%', pin: true, scrub: 0.6 }
      : { trigger: '.briefing', start: 'top 70%', end: 'center center', scrub: 0.6 },
  })
  bt.from('.briefing__bg', { xPercent: 12, autoAlpha: 0, ease: 'none' }, 0)
    .from('.briefing__hero', { yPercent: 18, autoAlpha: 0, ease: 'power2.out' }, 0)
  agents.forEach((a) => {
    const x = parseFloat(a.dataset.x)
    const sx = desktop ? Math.min(window.innerWidth / 9, 150) : window.innerWidth / 7.5
    bt.fromTo(a, { x: 0, xPercent: -50, autoAlpha: 0 }, { x: x * sx, xPercent: -50, autoAlpha: 1, ease: 'power2.out' }, 0.15)
    bt.fromTo($('.agent__shadow', a), { skewX: 0, scaleY: 0, xPercent: -50 }, { skewX: x > 0 ? -38 : 38, scaleY: 1, xPercent: -50, ease: 'none' }, 0.3)
  })
  bt.from('.briefing__copy > *', { y: 30, autoAlpha: 0, stagger: 0.08, ease: 'power2.out' }, 0.35)
  const typed = $('[data-typed]'); const typedText = typed.textContent
  typed.textContent = ''
  ScrollTrigger.create({ trigger: '.briefing', start: 'top 40%', once: true, onEnter: () => decode(typed, typedText, 2.6) })

  // File intros: cards fall through the screen
  $$('.file-intro').forEach((sec) => {
    const cards = $$('.card', sec)
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: desktop ? 'top top' : 'top 80%', end: desktop ? '+=100%' : 'bottom top', pin: desktop, scrub: 0.8 } })
    cards.forEach((c, i) => {
      const left = (i / cards.length) * 100 + (Math.random() * 6 - 3)
      gsap.set(c, { left: `${left}%`, top: '-20%', rotate: Math.random() * 60 - 30 })
      tl.to(c, { top: '120%', rotate: `+=${Math.random() * 400 - 200}`, ease: 'none', duration: 1 }, i * 0.06)
    })
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 75%', toggleActions: 'play none none reverse' } })
      .from($('.file-intro__num', sec), { letterSpacing: '0.5em', autoAlpha: 0, ease: 'power3.out', duration: 1.4 }, 0)
      .from([$('.file-intro__cover', sec), $('.file-intro__label', sec)], { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.4)
  })

  // Missions: pinned dossier, art slides in, text decodes, stamp thumps
  $$('.mission').forEach((sec) => {
    const text = $('.mission__text', sec)
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: desktop ? 'top top' : 'top 75%', end: desktop ? '+=90%' : 'center center', pin: desktop, scrub: 0.6 } })
    tl.from($('.mission__art', sec), { clipPath: 'inset(0 0 0 100%)', ease: 'power2.inOut', duration: 0.5 }, 0)
      .from($('.mission__art > *', sec), { scale: 1.25, ease: 'power1.out', duration: 1 }, 0)
      .from($('.mission__name', sec), { y: 60, autoAlpha: 0, duration: 0.35 }, 0.05)
      .from([$('.mission__num', sec), $('.mission__tag', sec)], { autoAlpha: 0, y: 20, duration: 0.3, stagger: 0.05 }, 0.1)
      .from($$('.mission__meta > div, .mission__link', sec), { autoAlpha: 0, y: 16, duration: 0.25, stagger: 0.05 }, 0.35)
      .fromTo($('.stamp', sec), { scale: 2.4, autoAlpha: 0, rotate: -20 }, { scale: 1, autoAlpha: 0.9, rotate: -9, duration: 0.18, ease: 'back.out(3)' }, 0.6)
      .to({}, { duration: 0.4 })
    $$('.route, .wire, .tool', sec).forEach((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 600
      tl.fromTo(p, { strokeDashoffset: len, strokeDasharray: `${len}` }, { strokeDashoffset: 0, duration: 0.6, ease: 'none' }, 0.2)
    })
    $$('.bar', sec).forEach((b, i) => tl.from(b, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3 }, 0.3 + i * 0.05))
    $$('.node', sec).forEach((n, i) => tl.from(n, { autoAlpha: 0, y: 20, duration: 0.2 }, 0.15 + i * 0.07))
    $$('.bore circle', sec).forEach((c, i) => tl.from(c, { autoAlpha: 0, duration: 0.1 }, 0.4 + i * 0.03))
    ScrollTrigger.create({ trigger: sec, start: desktop ? 'top 30%' : 'top 70%', once: true, onEnter: () => decode(text, text.dataset.text, 1.8) })
  })

  return () => { typed.textContent = typedText }
})

// Without motion: show decoded text immediately
if (reduce) {
  $$('.mission__text').forEach((t) => (t.textContent = t.dataset.text))
}

/* ---------------- finale ---------------- */
const vid = $('#finaleVideo')
let loaded = false, played = false
function loadVideo() {
  if (loaded) return
  loaded = true
  $$('source', vid).forEach((s) => (s.src = s.dataset.src))
  vid.load()
}
function reveal() {
  const tl = gsap.timeline()
  tl.fromTo('.finale__title', { autoAlpha: 0, letterSpacing: '0.02em' }, { autoAlpha: 0.95, letterSpacing: '0.16em', duration: 1.8, ease: 'power3.out' })
    .fromTo('.finale__contact', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, '-=1')
    .to('.finale__replay', { autoAlpha: 1, duration: 0.6 }, '-=.4')
}
function playFinale() {
  if (played) return
  played = true
  loadVideo()
  if (reduce) { vid.poster = '/media/finale-end.jpg'; reveal(); return }
  vid.currentTime = 0
  const p = vid.play()
  if (p && p.catch) p.catch(() => reveal())
  // reveal the name as he reaches the camera
  const onTime = () => { if (vid.duration && vid.currentTime > vid.duration - 3.2) { vid.removeEventListener('timeupdate', onTime); reveal() } }
  vid.addEventListener('timeupdate', onTime)
}
ScrollTrigger.create({ trigger: '.finale', start: 'top 160%', once: true, onEnter: loadVideo })
ScrollTrigger.create({ trigger: '.finale__stage', start: 'top 35%', once: true, onEnter: playFinale })
$('#replay').addEventListener('click', () => {
  gsap.to(['.finale__title', '.finale__contact', '.finale__replay'], { autoAlpha: 0, duration: 0.4 })
  played = false
  setTimeout(playFinale, 450)
})
$$('[data-todo]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()))

/* ---------------- sound toggle ---------------- */
const snd = $('#sound')
snd.addEventListener('click', () => {
  const on = snd.getAttribute('aria-pressed') !== 'true'
  snd.setAttribute('aria-pressed', String(on))
  toggleSound(on)
})

window.addEventListener('load', () => ScrollTrigger.refresh())

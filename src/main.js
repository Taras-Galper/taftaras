import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { files } from './data.js'
import { buildDeck, animateDeck } from './cards.js'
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

/* ---------------- projects deck ---------------- */
const deckHost = $('#missions')
const projects = buildDeck(deckHost, files)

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
  tl.set(['.intro__ring', '.intro .hairline', '.intro__pitch', '.intro__roles span', '.intro__roles i', '#tunnel'], { autoAlpha: 0 })
    .set(letters, { autoAlpha: 0, letterSpacing: 0 })
    .to('#tunnel', { autoAlpha: 1, duration: 1.6, ease: 'power1.in' }, 0.3)
    .fromTo('.intro__ring', { scale: 0.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.4, ease: 'expo.out' }, 1.2)
    .fromTo('.intro .hairline', { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, autoAlpha: 1, duration: 1.6, ease: 'expo.inOut' }, 0.6)
    .fromTo('.intro__ring', { filter: 'brightness(.6)' }, { filter: 'brightness(1.15)', duration: 0.5, yoyo: true, repeat: 1 }, 2.4)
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

  // Hero: the aperture closes as you scroll away
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero .hairline', { scaleX: 0, ease: 'none' }, 0)
    .to('.hero__title', { yPercent: -60, autoAlpha: 0, ease: 'none' }, 0)
    .to('.hero__ring', { scale: 0.05, ease: 'power1.in' }, 0)

  // Hero tunnel only runs while visible
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? tun2.start() : tun2.stop()) })

  // Briefing: the three cover cards are dealt onto the table
  const covers = $$('.cover')
  const bt = gsap.timeline({
    scrollTrigger: desktop
      ? { trigger: '.briefing', start: 'top top', end: '+=120%', pin: true, scrub: 0.6 }
      : { trigger: '.briefing', start: 'top 70%', end: 'center center', scrub: 0.6 },
  })
  bt.from('.briefing__bg', { xPercent: 12, autoAlpha: 0, ease: 'none' }, 0)
  covers.forEach((c, i) => {
    bt.from(c, { y: window.innerHeight * 0.8, x: (1 - i) * 120, rotation: (i - 1) * -40, autoAlpha: 0, ease: 'power3.out', duration: 0.5 }, 0.08 + i * 0.12)
    bt.from(c.querySelector('svg'), { scale: 0.4, autoAlpha: 0, duration: 0.3 }, 0.35 + i * 0.12)
  })
  bt.from('.briefing__copy > *', { y: 30, autoAlpha: 0, stagger: 0.08, ease: 'power2.out' }, 0.35)
  const typed = $('[data-typed]'); const typedText = typed.textContent
  typed.textContent = ''
  ScrollTrigger.create({ trigger: '.briefing', start: 'top 40%', once: true, onEnter: () => decode(typed, typedText, 2.6) })

  const undoDeck = animateDeck(deckHost, projects, files, { desktop, reduce: false })

  return () => { typed.textContent = typedText; undoDeck() }
})

// Without motion: a static stack of project cards
if (reduce) animateDeck(deckHost, projects, files, { desktop: true, reduce: true })

/* ---------------- finale ---------------- */
const vid = $('#finaleVideo')
const loopVid = $('#finaleLoop')
const finaleStage = $('.finale__stage')
let loaded = false, played = false
function loadVideo() {
  if (loaded) return
  loaded = true
  for (const v of [vid, loopVid]) {
    $$('source', v).forEach((s) => (s.src = s.dataset.src))
    v.preload = 'auto'
    v.load()
  }
}
// the intro plays once, then the march carries on forever in a seamless loop
function startLoop() {
  loopVid.currentTime = 0
  const p = loopVid.play()
  const show = () => finaleStage.classList.add('is-looping')
  if (p && p.then) p.then(show).catch(() => {})
  else show()
}
function stopLoop() {
  finaleStage.classList.remove('is-looping')
  loopVid.pause()
}
vid.addEventListener('ended', () => { if (!reduce) startLoop() })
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
  stopLoop()
  vid.currentTime = 0
  const p = vid.play()
  if (p && p.catch) p.catch(() => reveal())
  // reveal the name as he reaches the camera
  const onTime = () => { if (vid.duration && vid.currentTime > Math.min(6.8, vid.duration - 1.6)) { vid.removeEventListener('timeupdate', onTime); reveal() } }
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

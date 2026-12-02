import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { files } from './data.js'
import { buildDeck, animateDeck } from './cards.js'
import { toggleSound } from './sound.js'
import { buildForge } from './forge.js'

gsap.registerPlugin(ScrollTrigger)
// phones: the address bar showing/hiding must not re-measure pinned scenes mid-swipe
ScrollTrigger.config({ ignoreMobileResize: true })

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

/* ---------------- opening: from pixels to steel ---------------- */
const hero = $('#hero')
const forge = buildForge(hero)
let opened = false
function openSite() {
  if (opened) return
  opened = true
  document.body.classList.remove('is-intro')
  document.documentElement.classList.add('is-ready')
  hero.classList.add('is-done')
  lenis && lenis.start()
}
// plays on every visit; Skip (or Esc) jumps to the finished plate
if (reduce) {
  forge.finish()
  openSite()
} else {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  document.body.classList.add('is-intro')
  lenis && lenis.stop()
  forge.tl.eventCallback('onComplete', openSite)
  const skip = () => { if (opened) return; forge.finish(); openSite() }
  $('#skip').addEventListener('click', skip)
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') skip() })
  const go = () => forge.play()
  document.fonts && document.fonts.ready ? document.fonts.ready.then(go) : go()
}

/* ---------------- scroll scenes ---------------- */
const mm = gsap.matchMedia()

mm.add({ desktop: '(min-width: 761px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
  const { desktop, motion } = ctx.conditions
  if (!motion) return

  // Hero: the finished plate slides up and dims as you scroll away
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.forge__svg', { yPercent: -18, scale: 0.94, ease: 'none' }, 0)
    .to('.forge__shade', { opacity: 1, ease: 'none' }, 0)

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

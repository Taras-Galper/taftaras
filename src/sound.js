// An original spy-style loop, synthesised live with the Web Audio API.
// No audio files, no licensing: a minor-key bass ostinato, muted plucks,
// brushed hats and a slow brass-like pad. Starts only when the visitor turns it on.

let ctx, master, timer, offT, step = 0, nextTime = 0
const BPM = 112
const S16 = 60 / BPM / 4

// D minor. Bass ostinato (semitones from D2), -1 = rest
const BASS = [0, -1, 0, 3, -1, 5, 3, -1, 0, -1, 0, 7, -1, 6, 5, 3]
const PLUCK = [-1, -1, 12, -1, -1, -1, 15, -1, -1, -1, 12, -1, 13, -1, 14, -1]
const PADS = [[0, 3, 7, 11], [0, 3, 7, 11], [-2, 2, 5, 9], [-4, 0, 3, 8]] // Dm(maj7), Dm(maj7), C/Bb-ish, Bbmaj7

const D2 = 73.42
const f = (semi, base = D2) => base * Math.pow(2, semi / 12)

function noiseBuffer() {
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}
let noise

function bass(t, semi) {
  const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter()
  o.type = 'sawtooth'; o.frequency.value = f(semi)
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(180, t + 0.22)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
  o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + 0.32)
}

function pluck(t, semi) {
  const o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter()
  o.type = 'square'; o.frequency.value = f(semi)
  bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 2.5
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
  o.connect(bp).connect(g).connect(master); o.start(t); o.stop(t + 0.18)
}

function hat(t, accent) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter()
  s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 7000
  const v = accent ? 0.09 : 0.04
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (accent ? 0.12 : 0.05))
  s.connect(hp).connect(g).connect(master); s.start(t); s.stop(t + 0.13)
}

function pad(t, chord, dur) {
  chord.forEach((semi) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter()
    o.type = 'sawtooth'; o.frequency.value = f(semi + 24); o.detune.value = (Math.random() - 0.5) * 12
    lp.type = 'lowpass'; lp.frequency.value = 1100
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 0.6); g.gain.linearRampToValueAtTime(0.0001, t + dur)
    o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05)
  })
}

function schedule() {
  while (nextTime < ctx.currentTime + 0.12) {
    const i = step % 16, bar = Math.floor(step / 16)
    if (BASS[i] >= 0) bass(nextTime, BASS[i])
    if (bar % 2 === 1 && PLUCK[i] >= 0) pluck(nextTime, PLUCK[i])
    if (i % 2 === 0) hat(nextTime, i % 4 === 2)
    if (i === 0 && bar % 2 === 0) pad(nextTime, PADS[(bar / 2) % PADS.length], S16 * 32)
    nextTime += S16; step++
  }
}

export function toggleSound(on) {
  if (on) {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      master = ctx.createGain(); master.gain.value = 0
      const comp = ctx.createDynamicsCompressor()
      master.connect(comp).connect(ctx.destination)
      noise = noiseBuffer()
    }
    clearTimeout(offT)
    ctx.resume()
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
    master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2)
    nextTime = ctx.currentTime + 0.05
    clearInterval(timer); timer = setInterval(schedule, 25)
  } else if (ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5)
    offT = setTimeout(() => { clearInterval(timer); ctx.suspend() }, 600)
  }
}

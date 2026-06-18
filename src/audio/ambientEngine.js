/** 五声音阶（D 调），用于东方氛围背景与提示音 */
const PENTATONIC = [293.66, 329.63, 369.99, 440.0, 493.88]

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

class AmbientEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.bgGain = null
    this.sfxGain = null
    this.muted = false
    this.bgRunning = false
    this.bgTimer = null
    this.droneNodes = []
    this.bgDuckRestoreValue = null
  }

  async ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return false

      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.bgGain = this.ctx.createGain()
      this.sfxGain = this.ctx.createGain()

      this.bgGain.gain.value = 0.1
      this.sfxGain.gain.value = 0.28

      this.bgGain.connect(this.masterGain)
      this.sfxGain.connect(this.masterGain)
      this.masterGain.connect(this.ctx.destination)
      this.applyMute()
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }

    return true
  }

  setMuted(muted) {
    this.muted = muted
    this.applyMute()
  }

  applyMute() {
    if (!this.masterGain) return
    const target = this.muted ? 0 : 1
    const now = this.ctx?.currentTime ?? 0
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(target, now)
  }

  startBackground() {
    if (this.bgRunning || !this.ctx) return
    this.bgRunning = true
    this.startDrone()
    this.schedulePlucks()
  }

  stopBackground() {
    this.bgRunning = false
    if (this.bgTimer) {
      clearTimeout(this.bgTimer)
      this.bgTimer = null
    }
    this.droneNodes.forEach((node) => {
      try {
        node.stop?.()
        node.disconnect?.()
      } catch {
        /* ignore */
      }
    })
    this.droneNodes = []
  }

  startDrone() {
    if (this.droneNodes.length > 0) return

    ;[110, 146.83].forEach((freq) => {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.value = 0.012
      osc.connect(gain)
      gain.connect(this.bgGain)
      osc.start()
      this.droneNodes.push(osc, gain)
    })
  }

  schedulePlucks() {
    if (!this.bgRunning) return

    const delay = 6000 + Math.random() * 8000
    this.bgTimer = window.setTimeout(() => {
      if (this.bgRunning && this.ctx && !this.muted) {
        this.playPluck(pickRandom(PENTATONIC), 0.045, 1.4)
      }
      this.schedulePlucks()
    }, delay)
  }

  playPluck(freq, volume = 0.05, duration = 1.2) {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, t)
    osc.frequency.exponentialRampToValueAtTime(freq * 0.98, t + duration)

    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)

    osc.connect(gain)
    gain.connect(this.bgGain)
    osc.start(t)
    osc.stop(t + duration + 0.05)
  }

  playBell(freq, when, volume, decay = 0.9) {
    if (!this.ctx || this.muted) return

    const t = when ?? this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const harmonic = this.ctx.createOscillator()
    const mix = this.ctx.createGain()
    const env = this.ctx.createGain()

    osc.type = 'sine'
    harmonic.type = 'sine'
    osc.frequency.setValueAtTime(freq, t)
    harmonic.frequency.setValueAtTime(freq * 2.01, t)

    mix.gain.value = 0.75
    const harmGain = this.ctx.createGain()
    harmGain.gain.value = 0.18

    osc.connect(mix)
    harmonic.connect(harmGain)
    harmGain.connect(mix)
    mix.connect(env)
    env.connect(this.sfxGain)

    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(volume, t + 0.02)
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay)

    osc.start(t)
    harmonic.start(t)
    osc.stop(t + decay + 0.05)
    harmonic.stop(t + decay + 0.05)
  }

  playWelcomeCue() {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime
    const notes = [369.99, 440.0, 493.88]
    notes.forEach((freq, i) => {
      this.playBell(freq, t + i * 0.38, 0.16, 0.85)
    })
  }

  playFarewellCue() {
    if (!this.ctx || this.muted) return

    const t = this.ctx.currentTime
    const notes = [440.0, 329.63]
    notes.forEach((freq, i) => {
      this.playBell(freq, t + i * 0.45, 0.1, 0.7)
    })
  }

  duckBackground(level = 0.22) {
    if (!this.bgGain || !this.ctx || this.muted) return

    const now = this.ctx.currentTime
    const current = this.bgGain.gain.value
    this.bgDuckRestoreValue = current
    this.bgGain.gain.cancelScheduledValues(now)
    this.bgGain.gain.setValueAtTime(current, now)
    this.bgGain.gain.linearRampToValueAtTime(current * level, now + 0.35)
  }

  restoreBackground() {
    if (!this.bgGain || !this.ctx) return

    const now = this.ctx.currentTime
    const target = this.bgDuckRestoreValue ?? 0.1
    this.bgGain.gain.cancelScheduledValues(now)
    this.bgGain.gain.setValueAtTime(this.bgGain.gain.value, now)
    this.bgGain.gain.linearRampToValueAtTime(target, now + 0.5)
    this.bgDuckRestoreValue = null
  }
}

export const ambientEngine = new AmbientEngine()

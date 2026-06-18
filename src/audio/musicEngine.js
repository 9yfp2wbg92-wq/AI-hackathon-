import mainBgmSrc from '../assets/bgm-main.mp3'
import welcomeBgmSrc from '../assets/bgm-welcome.mp3'

export const MUSIC_FADE_MS = 900
export const MAIN_WELCOME_FADE_OUT_MS = 500

class MusicEngine {
  constructor() {
    this.mainAudio = null
    this.welcomeAudio = null
    this.muted = false
    this.welcomeActive = false
    this.mainTargetVolume = 0.42
    this.welcomeTargetVolume = 0.48
    this.mainDuckRestore = null
    this.activeFadeId = 0
  }

  ensureAudios() {
    if (!this.mainAudio) {
      this.mainAudio = this.createAudio(mainBgmSrc)
    }
    if (!this.welcomeAudio) {
      this.welcomeAudio = this.createAudio(welcomeBgmSrc)
    }
  }

  createAudio(src) {
    const audio = new Audio(src)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0
    return audio
  }

  cancelFades() {
    this.activeFadeId += 1
  }

  fadeAudio(audio, toVolume, durationMs = MUSIC_FADE_MS) {
    this.cancelFades()
    const fadeId = this.activeFadeId

    return new Promise((resolve) => {
      if (!audio) {
        resolve()
        return
      }

      const from = audio.volume
      const start = performance.now()

      const step = (now) => {
        if (fadeId !== this.activeFadeId) {
          resolve()
          return
        }

        const progress = Math.min(1, (now - start) / durationMs)
        audio.volume = this.muted ? 0 : from + (toVolume - from) * progress

        if (progress < 1) {
          requestAnimationFrame(step)
        } else {
          resolve()
        }
      }

      requestAnimationFrame(step)
    })
  }

  setMuted(muted) {
    this.muted = muted
    this.ensureAudios()

    if (muted) {
      this.cancelFades()
      if (this.mainAudio) this.mainAudio.volume = 0
      if (this.welcomeAudio) this.welcomeAudio.volume = 0
      return
    }

    if (this.welcomeActive && this.welcomeAudio) {
      this.welcomeAudio.volume = this.welcomeTargetVolume
    } else if (this.mainAudio) {
      this.mainAudio.volume = this.mainDuckRestore ?? this.mainTargetVolume
    }
  }

  async startMainLoop() {
    this.ensureAudios()
    if (this.welcomeActive) return

    try {
      if (this.mainAudio.paused) {
        this.mainAudio.volume = 0
        await this.mainAudio.play()
      }
      if (!this.muted) {
        await this.fadeAudio(this.mainAudio, this.mainTargetVolume, MUSIC_FADE_MS)
      }
    } catch {
      /* autoplay may be blocked until user gesture */
    }
  }

  async enterWelcomeSequence() {
    this.ensureAudios()
    if (this.welcomeActive) return

    this.welcomeActive = true
    this.mainDuckRestore = null

    await this.fadeAudio(this.mainAudio, 0, MAIN_WELCOME_FADE_OUT_MS)
    this.mainAudio.pause()

    try {
      this.welcomeAudio.currentTime = 0
      this.welcomeAudio.volume = 0
      await this.welcomeAudio.play()
    } catch {
      /* ignore */
    }

    if (!this.muted) {
      await this.fadeAudio(this.welcomeAudio, this.welcomeTargetVolume, MUSIC_FADE_MS)
    }
  }

  async exitWelcomeSequence() {
    this.ensureAudios()
    if (!this.welcomeActive) return

    await this.fadeAudio(this.welcomeAudio, 0, MUSIC_FADE_MS)
    this.welcomeAudio.pause()
    this.welcomeAudio.currentTime = 0
    this.welcomeActive = false

    try {
      if (this.mainAudio.paused) {
        this.mainAudio.volume = 0
        await this.mainAudio.play()
      }
    } catch {
      /* ignore */
    }

    if (!this.muted) {
      await this.fadeAudio(this.mainAudio, this.mainTargetVolume, MUSIC_FADE_MS)
    }
  }

  async abortWelcomeSequence() {
    this.cancelFades()
    this.ensureAudios()

    if (this.welcomeAudio) {
      this.welcomeAudio.pause()
      this.welcomeAudio.volume = 0
      this.welcomeAudio.currentTime = 0
    }

    this.welcomeActive = false
    this.mainDuckRestore = null

    try {
      if (this.mainAudio?.paused) {
        this.mainAudio.volume = 0
        await this.mainAudio.play()
      }
    } catch {
      /* ignore */
    }

    if (!this.muted && this.mainAudio) {
      await this.fadeAudio(this.mainAudio, this.mainTargetVolume, MUSIC_FADE_MS)
    }
  }

  duckMain(level = 0.22) {
    if (!this.mainAudio || this.welcomeActive || this.muted) return

    this.mainDuckRestore = this.mainAudio.volume
    this.fadeAudio(this.mainAudio, this.mainTargetVolume * level, 350)
  }

  restoreMain() {
    if (!this.mainAudio || this.welcomeActive || this.muted) return

    const target = this.mainDuckRestore ?? this.mainTargetVolume
    this.fadeAudio(this.mainAudio, target, 500)
    this.mainDuckRestore = null
  }
}

export const musicEngine = new MusicEngine()

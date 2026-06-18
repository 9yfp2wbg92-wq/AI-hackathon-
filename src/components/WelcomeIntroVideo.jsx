import { useCallback, useEffect, useRef, useState } from 'react'
import welcomeIntroMp4 from '../assets/welcome-intro.mp4'
import { useAudio } from '../context/AudioProvider'
import { MUSIC_FADE_MS } from '../audio/musicEngine'

const FADE_MS = MUSIC_FADE_MS
const VIDEO_SOURCES = [
  { src: welcomeIntroMp4, type: 'video/mp4' },
  { src: '/welcome-intro.mov', type: 'video/quicktime' },
]

export default function WelcomeIntroVideo({ onComplete }) {
  const videoRef = useRef(null)
  const sourceIndexRef = useRef(0)
  const [fading, setFading] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const completedRef = useRef(false)
  const startedRef = useRef(false)
  const { enterWelcomeSequence } = useAudio()

  useEffect(() => {
    enterWelcomeSequence()
  }, [enterWelcomeSequence])

  const finish = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    setFading(true)
    window.setTimeout(onComplete, FADE_MS)
  }, [onComplete])

  const tryPlay = useCallback(async () => {
    const el = videoRef.current
    if (!el || completedRef.current || loadError) return false

    el.muted = true
    el.defaultMuted = true
    el.setAttribute('playsinline', '')
    el.setAttribute('webkit-playsinline', '')

    try {
      await el.play()
      setNeedsTap(false)
      return true
    } catch {
      setNeedsTap(true)
      return false
    }
  }, [loadError])

  const loadSource = useCallback((index) => {
    const el = videoRef.current
    if (!el || index >= VIDEO_SOURCES.length) {
      setLoadError(true)
      setNeedsTap(true)
      return false
    }

    sourceIndexRef.current = index
    const source = VIDEO_SOURCES[index]
    el.src = source.src
    el.load()
    return true
  }, [])

  const handleVideoClick = useCallback(async () => {
    const el = videoRef.current
    if (!el || completedRef.current) return
    if (loadError) {
      loadSource(0)
      setLoadError(false)
      return
    }
    if (el.paused) {
      await tryPlay()
    }
  }, [tryPlay, loadError, loadSource])

  const handleEnded = useCallback(() => {
    if (startedRef.current) {
      finish()
    }
  }, [finish])

  const handlePlaying = useCallback(() => {
    startedRef.current = true
    setNeedsTap(false)
    setLoadError(false)
  }, [])

  const handleTimeUpdate = useCallback(() => {
    const el = videoRef.current
    if (el && el.currentTime > 0.05) {
      startedRef.current = true
      setNeedsTap(false)
    }
  }, [])

  const handleError = useCallback(() => {
    const next = sourceIndexRef.current + 1
    if (loadSource(next)) return
    setLoadError(true)
    setNeedsTap(true)
  }, [loadSource])

  useEffect(() => {
    const el = videoRef.current
    if (!el) return undefined

    loadSource(0)

    const boot = () => {
      tryPlay()
    }

    el.addEventListener('loadeddata', boot)
    el.addEventListener('canplay', boot)

    return () => {
      el.removeEventListener('loadeddata', boot)
      el.removeEventListener('canplay', boot)
    }
  }, [loadSource, tryPlay])

  return (
    <div
      className={`welcome-intro fixed inset-0 z-30 bg-black ${
        fading ? 'welcome-intro--fade-out' : ''
      }`}
    >
      <video
        ref={videoRef}
        className="welcome-intro__video"
        muted
        playsInline
        autoPlay
        preload="auto"
        disablePictureInPicture
        onClick={handleVideoClick}
        onPlaying={handlePlaying}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={handleError}
      />

      {needsTap && !fading && (
        <button
          type="button"
          className="welcome-intro__play"
          onClick={handleVideoClick}
          aria-label={loadError ? '重新加载开场影片' : '播放开场影片'}
        >
          {loadError ? '点击重试' : '点击播放'}
        </button>
      )}

      <button
        type="button"
        onClick={finish}
        className="welcome-intro__skip"
        aria-label="跳过开场影片"
      >
        点击跳过
      </button>
    </div>
  )
}

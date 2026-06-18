import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { ambientEngine } from '../audio/ambientEngine'
import { musicEngine } from '../audio/musicEngine'

const STORAGE_KEY = 'palace-audio-muted'

const AudioContext = createContext(null)

function readMutedPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function AudioProvider({ children }) {
  const [muted, setMuted] = useState(readMutedPreference)
  const startedRef = useRef(false)

  const startAudio = useCallback(async () => {
    await ambientEngine.ensureContext()
    if (!startedRef.current) {
      startedRef.current = true
      musicEngine.startMainLoop()
    }
  }, [])

  useEffect(() => {
    ambientEngine.setMuted(muted)
    musicEngine.setMuted(muted)
    try {
      localStorage.setItem(STORAGE_KEY, String(muted))
    } catch {
      /* ignore */
    }
  }, [muted])

  useEffect(() => {
    startAudio()

    const unlock = () => {
      startAudio()
    }

    document.addEventListener('pointerdown', unlock)
    document.addEventListener('keydown', unlock)

    return () => {
      document.removeEventListener('pointerdown', unlock)
      document.removeEventListener('keydown', unlock)
    }
  }, [startAudio])

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      if (!next) startAudio()
      return next
    })
  }, [startAudio])

  const playWelcomeCue = useCallback(async () => {
    await startAudio()
    ambientEngine.playWelcomeCue()
  }, [startAudio])

  const playFarewellCue = useCallback(async () => {
    await startAudio()
    ambientEngine.playFarewellCue()
  }, [startAudio])

  const enterWelcomeSequence = useCallback(async () => {
    await startAudio()
    await musicEngine.enterWelcomeSequence()
  }, [startAudio])

  const exitWelcomeSequence = useCallback(async () => {
    await musicEngine.exitWelcomeSequence()
  }, [])

  const abortWelcomeSequence = useCallback(async () => {
    await musicEngine.abortWelcomeSequence()
  }, [])

  const duckMusic = useCallback(async () => {
    await startAudio()
    musicEngine.duckMain()
  }, [startAudio])

  const restoreMusic = useCallback(() => {
    musicEngine.restoreMain()
  }, [])

  const value = useMemo(
    () => ({
      muted,
      toggleMute,
      playWelcomeCue,
      playFarewellCue,
      enterWelcomeSequence,
      exitWelcomeSequence,
      abortWelcomeSequence,
      duckMusic,
      restoreMusic,
    }),
    [
      muted,
      toggleMute,
      playWelcomeCue,
      playFarewellCue,
      enterWelcomeSequence,
      exitWelcomeSequence,
      abortWelcomeSequence,
      duckMusic,
      restoreMusic,
    ]
  )

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
}

export function useAudio() {
  const ctx = useContext(AudioContext)
  if (!ctx) {
    throw new Error('useAudio must be used within AudioProvider')
  }
  return ctx
}

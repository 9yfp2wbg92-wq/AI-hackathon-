import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildPoemSpeechText,
  cancelPoemSpeech,
  getMandarinVoice,
  pickMandarinVoice,
  speakPoem,
} from '../utils/poemSpeech'

export function usePoemSpeech({
  poemTitle,
  poemLines,
  autoPlay = false,
  autoPlayDelayMs = 0,
  onSpeechStart,
  onSpeechEnd,
} = {}) {
  const [speaking, setSpeaking] = useState(false)
  const voiceRef = useRef(null)
  const autoPlayedRef = useRef(false)
  const sessionRef = useRef(0)

  const refreshVoice = useCallback(() => {
    try {
      if (!window.speechSynthesis) return
      voiceRef.current = pickMandarinVoice(window.speechSynthesis.getVoices()) ?? getMandarinVoice()
    } catch {
      voiceRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    sessionRef.current += 1
    cancelPoemSpeech()
    setSpeaking(false)
    onSpeechEnd?.()
  }, [onSpeechEnd])

  const start = useCallback(() => {
    sessionRef.current += 1
    const session = sessionRef.current
    cancelPoemSpeech()
    setSpeaking(false)

    const began = speakPoem(poemTitle, poemLines, {
      voice: voiceRef.current,
      onStart: () => {
        if (session !== sessionRef.current) return
        setSpeaking(true)
        onSpeechStart?.()
      },
      onEnd: () => {
        if (session !== sessionRef.current) return
        setSpeaking(false)
        onSpeechEnd?.()
      },
      onError: () => {
        if (session !== sessionRef.current) return
        setSpeaking(false)
      },
    })

    if (!began) {
      onSpeechEnd?.()
    }
  }, [poemTitle, poemLines, onSpeechStart, onSpeechEnd])

  const toggle = useCallback(() => {
    if (speaking) {
      stop()
      return
    }
    start()
  }, [speaking, start, stop])

  useEffect(() => {
    refreshVoice()

    if (!window.speechSynthesis) return undefined

    window.speechSynthesis.addEventListener('voiceschanged', refreshVoice)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', refreshVoice)
    }
  }, [refreshVoice])

  useEffect(() => {
    autoPlayedRef.current = false
  }, [poemTitle, poemLines])

  useEffect(() => {
    if (!autoPlay) return undefined

    const text = buildPoemSpeechText(poemTitle, poemLines)
    if (!text || autoPlayedRef.current) return undefined

    const timer = window.setTimeout(() => {
      if (autoPlayedRef.current) return
      autoPlayedRef.current = true
      start()
    }, autoPlayDelayMs)

    return () => window.clearTimeout(timer)
  }, [autoPlay, autoPlayDelayMs, poemTitle, poemLines, start])

  useEffect(() => () => {
    cancelPoemSpeech()
    setSpeaking(false)
  }, [])

  return {
    speaking,
    start,
    stop,
    toggle,
  }
}

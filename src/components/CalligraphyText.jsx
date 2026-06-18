import { useState, useEffect } from 'react'

export function getRevealDuration(text) {
  if (!text) return 0
  return 350 + Math.min(text.length * 70, 2400) + 400
}

export default function CalligraphyText({ text, className = '', onRevealComplete }) {
  const [phase, setPhase] = useState('hidden')

  useEffect(() => {
    if (!text) return undefined
    setPhase('hidden')
    const revealTimer = setTimeout(() => setPhase('revealing'), 350)
    const doneTimer = setTimeout(() => {
      setPhase('visible')
      onRevealComplete?.()
    }, getRevealDuration(text))
    return () => {
      clearTimeout(revealTimer)
      clearTimeout(doneTimer)
    }
  }, [text, onRevealComplete])

  return (
    <h2
      className={`calligraphy-text font-serif text-2xl md:text-3xl text-palace-gold text-center tracking-widest ${phase} ${className}`}
    >
      <span className="calligraphy-text__inner">{text}</span>
    </h2>
  )
}

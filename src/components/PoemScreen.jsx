import { useEffect, useMemo, useState } from 'react'
import PoemDisplay from './PoemDisplay'
import ScreenLayout from './ScreenLayout'
import { usePoemSpeech } from '../hooks/usePoemSpeech'

export default function PoemScreen({ poemTitle, poemLines, onShare }) {
  const [showActions, setShowActions] = useState(false)
  const lineCount = poemLines?.length || 4
  const lineDelay = (lineCount + 1) * 450 + 2200
  const autoReadDelayMs = useMemo(
    () => (lineCount + 1) * 450 + 900,
    [lineCount]
  )

  const { speaking, toggle, stop } = usePoemSpeech({
    poemTitle,
    poemLines,
    autoPlay: true,
    autoPlayDelayMs: autoReadDelayMs,
  })

  useEffect(() => {
    const timer = setTimeout(() => setShowActions(true), lineDelay)
    return () => clearTimeout(timer)
  }, [lineDelay])

  useEffect(() => () => {
    stop()
  }, [stop])

  return (
    <ScreenLayout className="!p-0">
      <div className="poem-screen relative w-full h-full flex items-center justify-center overflow-hidden">
        <div className="poem-screen__veil" aria-hidden="true" />

        <div className="relative z-10 w-full max-w-5xl px-8 md:px-16 animate-fade-in flex items-center justify-center">
          <PoemDisplay
            title={poemTitle}
            lines={poemLines}
            variant="classical"
            immersive
          />
        </div>

        <div className="poem-screen__actions animate-fade-in">
          <button
            type="button"
            onClick={toggle}
            className="btn-palace text-sm py-2 px-5"
            aria-pressed={speaking}
          >
            {speaking ? '停止' : '朗读'}
          </button>
          {showActions && onShare && (
            <button type="button" onClick={onShare} className="btn-palace text-sm py-2 px-5">
              保存纪念
            </button>
          )}
        </div>
      </div>
    </ScreenLayout>
  )
}

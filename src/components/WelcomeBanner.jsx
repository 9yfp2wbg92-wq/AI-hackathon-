import { useCallback, useEffect, useRef, useState } from 'react'
import welcomeBg from '../assets/welcome-bg.png'
import { useAudio } from '../context/AudioProvider'
import { MUSIC_FADE_MS } from '../audio/musicEngine'
import { splitTextAtCommas } from '../utils/splitCommaLines'

const FADE_MS = MUSIC_FADE_MS
const HONORIFICS = ['贵宾', '贵客', '上宾', '来宾', '阁下', '雅客', '领导']

function splitWelcomeText(text, name) {
  const nameIdx = text.indexOf(name)
  if (nameIdx < 0) return { before: text, guest: null, after: '' }

  const afterName = text.slice(nameIdx + name.length)
  const honorific = HONORIFICS.find((h) => afterName.startsWith(h))
  const guest = honorific ? `${name}${honorific}` : name

  return {
    before: text.slice(0, nameIdx),
    guest,
    after: text.slice(nameIdx + guest.length),
  }
}

export default function WelcomeBanner({
  name,
  welcomeTitle,
  honorificTitle,
  onContinue,
  autoAdvanceMs = 10000,
}) {
  const [bgSrc, setBgSrc] = useState(welcomeBg)
  const [fading, setFading] = useState(false)
  const exitingRef = useRef(false)
  const { exitWelcomeSequence } = useAudio()
  const displayName = name || '贵客'
  const welcomeText = welcomeTitle || `欢迎${displayName}${honorificTitle || ''}莅临故宫`
  const welcomeLines = splitTextAtCommas(welcomeText)

  const renderLine = (line) => {
    const parts = splitWelcomeText(line, displayName)
    if (parts.guest) {
      return (
        <>
          {parts.before}
          <span className="welcome-banner__guest">{parts.guest}</span>
          {parts.after}
        </>
      )
    }
    return line
  }

  const advance = useCallback(() => {
    if (exitingRef.current) return
    exitingRef.current = true
    setFading(true)
    exitWelcomeSequence()
    window.setTimeout(onContinue, FADE_MS)
  }, [exitWelcomeSequence, onContinue])

  useEffect(() => {
    if (!onContinue || !autoAdvanceMs) return undefined
    const timer = setTimeout(advance, autoAdvanceMs)
    return () => clearTimeout(timer)
  }, [advance, autoAdvanceMs, onContinue])

  return (
    <button
      type="button"
      onClick={advance}
      className={`welcome-banner fixed inset-0 z-20 w-full h-full flex items-center justify-center cursor-pointer border-0 outline-none ${
        fading ? 'welcome-banner--fade-out' : ''
      }`}
      aria-label="进入专属诗词"
    >
      <img
        src={bgSrc}
        alt=""
        className="welcome-banner__bg absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        draggable={false}
        aria-hidden="true"
        onError={() => setBgSrc('/welcome-bg.png')}
      />

      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 md:px-12 animate-fade-in w-full max-w-6xl">
        <div className="welcome-banner__calligraphy-wrap">
          <h1 className="welcome-banner__calligraphy font-calligraphy">
            {welcomeLines.map((line, index) => (
              <span key={index} className="welcome-banner__line">
                {index > 0 ? <br /> : null}
                {renderLine(line)}
              </span>
            ))}
          </h1>
        </div>
      </div>
    </button>
  )
}

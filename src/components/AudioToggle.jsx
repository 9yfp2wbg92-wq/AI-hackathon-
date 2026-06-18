import { useAudio } from '../context/AudioProvider'

export default function AudioToggle() {
  const { muted, toggleMute } = useAudio()

  return (
    <button
      type="button"
      onClick={toggleMute}
      className="audio-toggle fixed top-6 right-6 z-50 w-12 h-12 border-2 border-palace-gold/60
                 flex items-center justify-center text-palace-gold
                 hover:bg-palace-gold/15 hover:border-palace-gold
                 transition-all duration-300 bg-palace-ink/60 backdrop-blur-sm"
      aria-label={muted ? '开启声音' : '静音'}
      aria-pressed={muted}
    >
      {muted ? (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      )}
    </button>
  )
}

import { useNavigate } from 'react-router-dom'
import { useAudio } from '../context/AudioProvider'

export default function BackToIdleButton() {
  const navigate = useNavigate()
  const { abortWelcomeSequence } = useAudio()

  return (
    <button
      type="button"
      onClick={() => {
        abortWelcomeSequence()
        navigate('/')
      }}
      className="fixed bottom-6 right-6 z-40 w-12 h-12 border-2 border-palace-gold/60
                 flex items-center justify-center text-palace-gold
                 hover:bg-palace-gold/15 hover:border-palace-gold
                 transition-all duration-300 bg-palace-ink/60 backdrop-blur-sm"
      aria-label="返回待机画面"
    >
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
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
    </button>
  )
}

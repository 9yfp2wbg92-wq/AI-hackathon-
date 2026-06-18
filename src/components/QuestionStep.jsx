import { useState, useEffect, useCallback } from 'react'
import CalligraphyText from './CalligraphyText'
import GoldFlowFrame from './GoldFlowFrame'

const SWEEP_MS = 1200
const EXIT_MS = 500

export default function QuestionStep({
  question,
  type,
  options,
  value,
  onChange,
  onSelect,
  placeholder,
  questionKey,
  horizontal = true,
}) {
  const [displayQuestion, setDisplayQuestion] = useState(question)
  const [transitioning, setTransitioning] = useState(false)
  const [questionRevealed, setQuestionRevealed] = useState(false)
  const [optionsVisible, setOptionsVisible] = useState(false)
  const [optionsPhase, setOptionsPhase] = useState('idle')
  const [selectedOpt, setSelectedOpt] = useState(null)
  const [showInput, setShowInput] = useState(false)

  const handleRevealComplete = useCallback(() => {
    setQuestionRevealed(true)
    if (type === 'choice') {
      setOptionsVisible(true)
    } else {
      setShowInput(true)
    }
  }, [type])

  useEffect(() => {
    if (question === displayQuestion) return undefined
    setTransitioning(true)
    setQuestionRevealed(false)
    setOptionsVisible(false)
    setShowInput(false)
    const timer = setTimeout(() => {
      setDisplayQuestion(question)
      setTransitioning(false)
      setOptionsPhase('idle')
      setSelectedOpt(null)
    }, 450)
    return () => clearTimeout(timer)
  }, [question, displayQuestion, questionKey])

  const handleOptionClick = (opt) => {
    if (optionsPhase !== 'idle' || !questionRevealed) return
    onChange?.(opt)
    setSelectedOpt(opt)
    setOptionsPhase('sweep')

    setTimeout(() => setOptionsPhase('exit'), SWEEP_MS)
    setTimeout(() => {
      setOptionsVisible(false)
      onSelect?.(opt)
    }, SWEEP_MS + EXIT_MS)
  }

  const questionArea = (
    <div className="question-step__question-area">
      {!transitioning ? (
        <CalligraphyText
          text={displayQuestion}
          onRevealComplete={handleRevealComplete}
        />
      ) : (
        <span className="invisible font-serif text-2xl md:text-3xl tracking-widest" aria-hidden="true">
          {displayQuestion}
        </span>
      )}
    </div>
  )

  if (type === 'text') {
    return (
      <div className={`w-full max-w-2xl mx-auto question-step ${transitioning ? 'question-step--exit' : ''}`}>
        {questionArea}
        {showInput && questionRevealed && !transitioning && (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-6 py-3 bg-palace-brown/50 border border-palace-gold/40
                       rounded-sm text-palace-paper text-xl font-serif text-center
                       focus:outline-none focus:border-palace-gold placeholder:text-palace-paper/30
                       animate-fade-in"
            autoFocus
          />
        )}
      </div>
    )
  }

  return (
    <div className={`w-full max-w-5xl mx-auto question-step ${transitioning ? 'question-step--exit' : ''}`}>
      {questionArea}
      {optionsVisible && questionRevealed && !transitioning && (
        <div
          className={`question-step__options animate-fade-in ${
            horizontal
              ? 'flex flex-row flex-wrap justify-center gap-3 mt-2'
              : 'space-y-3 mt-2'
          }`}
        >
          {options.map((opt) => {
            const isSelected = selectedOpt === opt
            const isOther = selectedOpt && !isSelected
            const flow = optionsPhase === 'sweep' && isSelected ? 'sweep' : 'none'

            let extraClass = ''
            if (optionsPhase === 'exit' && isSelected) extraClass = ' option-btn-gold--exit-selected'
            if (optionsPhase === 'exit' && isOther) extraClass = ' option-btn-gold--exit-other'

            return (
              <GoldFlowFrame
                key={opt}
                as="button"
                type="button"
                flow={flow}
                disabled={optionsPhase !== 'idle'}
                onClick={() => handleOptionClick(opt)}
                className={`option-btn-gold${extraClass}`}
                contentClassName="option-btn-gold__label"
              >
                {opt}
              </GoldFlowFrame>
            )
          })}
        </div>
      )}
    </div>
  )
}

import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import QuestionStep from '../components/QuestionStep'
import CeremonyAnimation from '../components/CeremonyAnimation'
import WelcomeIntroVideo from '../components/WelcomeIntroVideo'
import WelcomeBanner from '../components/WelcomeBanner'
import PoemScreen from '../components/PoemScreen'
import QuestionFlowLayout from '../components/QuestionFlowLayout'
import ScreenLayout from '../components/ScreenLayout'
import BackToIdleButton from '../components/BackToIdleButton'
import { welcomeQuestions, welcomeCeremonySteps } from '../data/welcomeQuestions'
import { generateWelcomePoem } from '../services/ai'
import { addEntry } from '../services/storage'

export default function WelcomeFlow() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('questions')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [poem, setPoem] = useState(null)
  const [entryId, setEntryId] = useState(null)
  const [welcomeStep, setWelcomeStep] = useState('intro')
  const currentQuestion = welcomeQuestions[questionIndex]

  const advanceQuestion = useCallback((value) => {
    setAnswers((prev) => {
      const qid = welcomeQuestions[questionIndex].id
      return { ...prev, [qid]: value }
    })

    if (questionIndex < welcomeQuestions.length - 1) {
      setQuestionIndex((i) => i + 1)
    } else {
      setPhase('ceremony')
    }
  }, [questionIndex])

  const handleCeremonyComplete = useCallback(async () => {
    setPhase('generating')
    const result = await generateWelcomePoem(answers)
    setPoem(result)

    const entry = addEntry({
      type: 'welcome',
      name: answers.name || '贵客',
      poemTitle: result.title,
      poemLines: result.lines,
    })
    setEntryId(entry.id)
    setWelcomeStep('intro')
    setPhase('welcome')
  }, [answers])

  const handleReturn = () => navigate('/')
  const handleShare = () => {
    if (entryId) navigate(`/share/${entryId}`)
  }

  if (phase === 'welcome' && poem) {
    if (welcomeStep === 'intro') {
      return (
        <>
          <WelcomeIntroVideo onComplete={() => setWelcomeStep('banner')} />
          <BackToIdleButton />
        </>
      )
    }

    return (
      <>
        <WelcomeBanner
          name={answers.name || '贵客'}
          welcomeTitle={poem.welcomeTitle}
          honorificTitle={poem.honorificTitle}
          onContinue={() => setPhase('poem')}
          autoAdvanceMs={10000}
        />
        <BackToIdleButton />
      </>
    )
  }

  if (phase === 'poem' && poem) {
    return (
      <>
        <PoemScreen
          poemTitle={poem.title}
          poemLines={poem.lines}
          onShare={handleShare}
        />
        <BackToIdleButton />
      </>
    )
  }

  if (phase === 'ceremony' || phase === 'generating') {
    return (
      <>
        <CeremonyAnimation
          steps={welcomeCeremonySteps}
          onComplete={handleCeremonyComplete}
          loadingText={phase === 'generating' ? '正在研墨落笔……' : undefined}
        />
        <BackToIdleButton />
      </>
    )
  }

  const rawAnswer = answers[currentQuestion.id]
  const canProceed = Boolean(
    typeof rawAnswer === 'string' ? rawAnswer.trim() : rawAnswer
  )
  const isChoice = currentQuestion.type === 'choice'

  return (
    <>
      <ScreenLayout>
        <QuestionFlowLayout
          label="入宫迎宾"
          current={questionIndex + 1}
          total={welcomeQuestions.length}
          actions={
            !isChoice ? (
              <button
                type="button"
                disabled={!canProceed}
                onClick={() => advanceQuestion(answers[currentQuestion.id])}
                className="btn-palace-filled disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {questionIndex < welcomeQuestions.length - 1 ? '下一问' : '开启宫门'}
              </button>
            ) : null
          }
        >
          <QuestionStep
            questionKey={currentQuestion.id}
            question={currentQuestion.question}
            type={currentQuestion.type}
            options={currentQuestion.options}
            placeholder={currentQuestion.placeholder}
            value={answers[currentQuestion.id]}
            onChange={(val) => setAnswers({ ...answers, [currentQuestion.id]: val })}
            onSelect={isChoice ? advanceQuestion : undefined}
          />
        </QuestionFlowLayout>
      </ScreenLayout>
      <BackToIdleButton />
    </>
  )
}

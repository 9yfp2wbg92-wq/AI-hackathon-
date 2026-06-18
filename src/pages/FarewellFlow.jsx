import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import QuestionStep from '../components/QuestionStep'
import CeremonyAnimation from '../components/CeremonyAnimation'
import ImperialDecree from '../components/ImperialDecree'
import QuestionFlowLayout from '../components/QuestionFlowLayout'
import ScreenLayout from '../components/ScreenLayout'
import BackToIdleButton from '../components/BackToIdleButton'
import { farewellQuestions, farewellCeremonySteps } from '../data/farewellQuestions'
import { generateFarewellPoem } from '../services/ai'
import { addEntry } from '../services/storage'

export default function FarewellFlow() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('name')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [name, setName] = useState('')
  const [answers, setAnswers] = useState({})
  const [poem, setPoem] = useState(null)
  const [entryId, setEntryId] = useState(null)

  const currentQuestion = farewellQuestions[questionIndex]

  const handleNameSubmit = () => {
    if (name.trim()) {
      setAnswers({ name: name.trim() })
      setPhase('questions')
    }
  }

  const advanceQuestion = useCallback((value) => {
    setAnswers((prev) => {
      const qid = farewellQuestions[questionIndex].id
      return { ...prev, [qid]: value }
    })

    if (questionIndex < farewellQuestions.length - 1) {
      setQuestionIndex((i) => i + 1)
    } else {
      setPhase('ceremony')
    }
  }, [questionIndex])

  const handleCeremonyComplete = useCallback(async () => {
    setPhase('generating')
    const result = await generateFarewellPoem(answers)
    setPoem(result)

    const entry = addEntry({
      type: 'farewell',
      name: answers.name || '贵客',
      poemTitle: result.title,
      poemLines: result.lines,
    })
    setEntryId(entry.id)
    setPhase('result')
  }, [answers])

  const handleShare = () => {
    if (entryId) navigate(`/share/${entryId}`)
  }

  if (phase === 'result' && poem) {
    return (
      <>
        <ImperialDecree
          type="farewell"
          name={answers.name || '贵客'}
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
          steps={farewellCeremonySteps}
          onComplete={handleCeremonyComplete}
          loadingText={phase === 'generating' ? '正在整理归程笺……' : undefined}
        />
        <BackToIdleButton />
      </>
    )
  }

  if (phase === 'name') {
    return (
      <>
        <ScreenLayout>
          <div className="w-full max-w-2xl flex flex-col items-center">
            <div className="question-flow-header">
              <p className="font-serif text-palace-gold/70 text-sm tracking-widest">
                离宫送别
              </p>
            </div>
            <div className="question-flow-slot">
              <QuestionStep
                questionKey="name"
                question="请留下您的姓名，以便为您写归程笺"
                type="text"
                placeholder="请输入您的姓名"
                value={name}
                onChange={setName}
              />
            </div>
            <div className="question-flow-actions">
              <button
                type="button"
                disabled={!name.trim()}
                onClick={handleNameSubmit}
                className="btn-palace-filled disabled:opacity-40 disabled:cursor-not-allowed"
              >
                开始送别
              </button>
            </div>
          </div>
        </ScreenLayout>
        <BackToIdleButton />
      </>
    )
  }

  return (
    <>
      <ScreenLayout>
        <QuestionFlowLayout
          label="离宫送别"
          current={questionIndex + 1}
          total={farewellQuestions.length}
          actions={
            currentQuestion.type === 'text' ? (
              <button
                type="button"
                disabled={!String(answers[currentQuestion.id] || '').trim()}
                onClick={() => advanceQuestion(answers[currentQuestion.id])}
                className="btn-palace-filled disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {questionIndex < farewellQuestions.length - 1 ? '下一问' : '写归程笺'}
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
            onSelect={currentQuestion.type === 'choice' ? advanceQuestion : undefined}
          />
        </QuestionFlowLayout>
      </ScreenLayout>
      <BackToIdleButton />
    </>
  )
}

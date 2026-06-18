import { useState, useEffect, useRef } from 'react'
import ScreenLayout from './ScreenLayout'

const PARTICLES = [
  { top: '10%', left: '20%', size: 3, delay: '0s' },
  { top: '20%', right: '25%', size: 4, delay: '0.8s' },
  { top: '60%', left: '15%', size: 2, delay: '1.6s' },
  { top: '70%', right: '20%', size: 3, delay: '2.4s' },
  { top: '40%', left: '8%', size: 2, delay: '1.2s' },
  { top: '50%', right: '10%', size: 4, delay: '0.4s' },
]

export default function CeremonyAnimation({ steps, onComplete, loadingText }) {
  const [currentStep, setCurrentStep] = useState(0)
  const completedRef = useRef(false)

  useEffect(() => {
    if (currentStep < steps.length) {
      const timer = setTimeout(() => setCurrentStep((s) => s + 1), 1500)
      return () => clearTimeout(timer)
    }

    const doneTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true
        onComplete()
      }
    }, 2000)
    return () => clearTimeout(doneTimer)
  }, [currentStep, steps.length, onComplete])

  return (
    <ScreenLayout>
      <div className="ceremony-screen relative w-full h-full flex flex-col items-center justify-center animate-fade-in">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="gold-particle-dot"
            style={{
              top: p.top,
              left: p.left,
              right: p.right,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
          />
        ))}

        <div className="relative mb-12">
          <div className="w-36 h-36 border border-palace-gold/20 rounded-full flex items-center justify-center">
            <div className="w-28 h-28 border-2 border-palace-gold/30 rounded-full flex items-center justify-center">
              <div className="w-20 h-20 border-2 border-palace-gold/50 rounded-full flex items-center justify-center animate-pulse-gold bg-palace-red/20">
                <span className="font-serif text-4xl text-palace-gold">宫</span>
              </div>
            </div>
          </div>
        </div>

        {currentStep < steps.length ? (
          <p
            key={currentStep}
            className="font-serif text-2xl text-palace-gold shimmer-text animate-fade-in"
          >
            {steps[currentStep]}
          </p>
        ) : (
          <p className="font-serif text-2xl text-palace-gold shimmer-text animate-fade-in">
            {loadingText || '正在研墨落笔……'}
          </p>
        )}

        <div className="flex gap-2 mt-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                i <= currentStep ? 'bg-palace-gold' : 'bg-palace-gold/20'
              }`}
            />
          ))}
        </div>
      </div>
    </ScreenLayout>
  )
}

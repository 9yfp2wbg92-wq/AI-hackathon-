import { useMemo } from 'react'

const FLAKE_COUNT = 60

function createFlakes() {
  return Array.from({ length: FLAKE_COUNT }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 12,
    duration: 10 + Math.random() * 14,
    size: 2 + Math.random() * 4,
    opacity: 0.25 + Math.random() * 0.45,
    drift: -30 + Math.random() * 60,
  }))
}

export default function SnowEffect() {
  const flakes = useMemo(createFlakes, [])

  return (
    <div className="snow-container pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--snow-drift': `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

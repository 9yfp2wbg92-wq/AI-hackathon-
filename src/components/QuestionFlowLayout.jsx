export default function QuestionFlowLayout({ label, current, total, children, actions }) {
  return (
    <div className="w-full max-w-6xl flex flex-col items-center">
      <div className="question-flow-header">
        <p className="font-serif text-palace-gold/70 text-sm tracking-widest mb-2">
          {label} · 第 {current} / {total} 问
        </p>
        <div className="flex gap-2 justify-center">
          {Array.from({ length: total }, (_, i) => (
            <div
              key={i}
              className={`h-1 w-12 rounded transition-colors ${
                i < current ? 'bg-palace-gold' : 'bg-palace-gold/25'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="question-flow-slot">{children}</div>

      {actions && <div className="question-flow-actions">{actions}</div>}
    </div>
  )
}

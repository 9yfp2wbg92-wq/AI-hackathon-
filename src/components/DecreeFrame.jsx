export default function DecreeFrame({ children, className = '' }) {
  return (
    <div className={`relative w-full ${className}`}>
      <div className="absolute -inset-4 bg-palace-gold/10 blur-xl rounded-lg pointer-events-none" />
      <div className="decree-paper relative p-8 md:p-12 gold-particles overflow-hidden">
        {/* Corner ornaments */}
        <svg
          className="absolute top-3 left-3 w-8 h-8 text-palace-gold/50 pointer-events-none"
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 0h12v2H2v10H0V0zm20 0h12v12h-2V2H20V0z" />
        </svg>
        <svg
          className="absolute top-3 right-3 w-8 h-8 text-palace-gold/50 pointer-events-none scale-x-[-1]"
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 0h12v2H2v10H0V0zm20 0h12v12h-2V2H20V0z" />
        </svg>
        <svg
          className="absolute bottom-3 left-3 w-8 h-8 text-palace-gold/50 pointer-events-none scale-y-[-1]"
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 0h12v2H2v10H0V0zm20 0h12v12h-2V2H20V0z" />
        </svg>
        <svg
          className="absolute bottom-3 right-3 w-8 h-8 text-palace-gold/50 pointer-events-none scale-[-1]"
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 0h12v2H2v10H0V0zm20 0h12v12h-2V2H20V0z" />
        </svg>

        {/* Inner border */}
        <div className="absolute inset-4 border border-palace-red/15 pointer-events-none rounded-sm" />

        {children}
      </div>
    </div>
  )
}

export function DecreeHeader({ isWelcome }) {
  return (
    <div className="text-center mb-6 animate-fade-in">
      <div className="flex items-center justify-center gap-4 mb-3">
        <span className="h-px w-12 bg-palace-gold/40" />
        <span className="text-palace-gold/60 text-lg">◆</span>
        <span className="h-px w-12 bg-palace-gold/40" />
      </div>
      <h1 className="font-serif text-3xl md:text-4xl text-palace-red tracking-[0.3em] font-bold">
        {isWelcome ? '奉天承运' : '归程笺'}
      </h1>
      {isWelcome && (
        <h2 className="font-serif text-2xl md:text-3xl text-palace-red tracking-[0.2em] mt-2">
          紫禁城诏
        </h2>
      )}
      <div className="flex items-center justify-center gap-4 mt-3">
        <span className="h-px w-12 bg-palace-gold/40" />
        <span className="text-palace-gold/60 text-lg">◆</span>
        <span className="h-px w-12 bg-palace-gold/40" />
      </div>
    </div>
  )
}

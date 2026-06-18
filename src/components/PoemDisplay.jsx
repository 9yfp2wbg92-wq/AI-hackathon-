import { expandPoemLinesAtCommas, splitTextAtCommas } from '../utils/splitCommaLines'

export default function PoemDisplay({
  title,
  lines,
  variant = 'classical',
  compact = false,
  immersive = false,
  showTopTitle = true,
  centered = false,
  stacked = false,
}) {
  const isClassical = variant === 'classical'
  const poemLines = lines || []
  const displayLines = isClassical ? expandPoemLinesAtCommas(poemLines) : poemLines
  const lineStep = 0.45

  if (immersive && isClassical) {
    return (
      <div className="poem-display-horizontal flex flex-col items-center justify-center text-center w-full">
        {title && (
          <h2
            className="poem-display-horizontal__title poem-display-horizontal__title--reveal font-serif text-2xl md:text-3xl lg:text-4xl tracking-[0.35em] mb-8 md:mb-12"
          >
            {splitTextAtCommas(title).map((segment, index) => (
              <span key={index} className="block">
                {segment}
              </span>
            ))}
          </h2>
        )}
        <div className="flex flex-col items-center justify-center gap-4 md:gap-6 w-full">
          {displayLines.map((line, index) => (
            <p
              key={index}
              className="poem-line-horizontal font-serif text-2xl md:text-3xl lg:text-[2.25rem] tracking-[0.28em] text-palace-paper/95 poem-line-horizontal--reveal w-full text-center"
              style={{ animationDelay: `${(index + 1) * lineStep}s` }}
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={centered ? 'text-center flex flex-col items-center w-full' : 'text-center'}>
      {title && !immersive && showTopTitle && (
        <h3
          className={`font-serif mb-4 ${
            immersive
              ? 'text-2xl md:text-3xl tracking-[0.3em] text-palace-gold shimmer-text mb-10 md:mb-14'
              : isClassical
                ? compact
                  ? 'text-lg tracking-widest text-palace-red'
                  : 'text-xl tracking-widest text-palace-red'
                : 'text-lg text-palace-red'
          }`}
        >
          {title}
        </h3>
      )}
      <div
        className={`font-serif ${
          compact ? 'leading-relaxed' : 'leading-loose'
        } ${
          immersive
            ? 'text-2xl md:text-3xl lg:text-4xl tracking-[0.25em]'
            : isClassical
              ? compact
                ? 'text-lg md:text-xl tracking-wider'
                : 'text-xl md:text-2xl tracking-wider'
              : 'text-sm md:text-base'
        } ${immersive ? 'text-palace-paper/95' : 'text-palace-ink/90'}`}
      >
        {isClassical ? (
          <div className={`flex flex-row justify-center gap-6 md:gap-8 overflow-visible ${centered ? 'items-center' : 'items-start'}`}>
            {[...poemLines].reverse().map((line, i) => (
              <p
                key={i}
                className="animate-fade-in-up writing-vertical poem-line-vertical whitespace-pre-line text-center"
                style={{
                  animationDelay: `${(poemLines.length - 1 - i) * 0.2}s`,
                  writingMode: 'vertical-rl',
                }}
              >
                {splitTextAtCommas(line).join('\n')}
              </p>
            ))}
            {title && (
              <h3
                className="animate-fade-in-up writing-vertical poem-line-vertical text-palace-red text-xl tracking-widest whitespace-pre-line text-center"
                style={{ animationDelay: '0s', writingMode: 'vertical-rl' }}
              >
                {splitTextAtCommas(title).join('\n')}
              </h3>
            )}
          </div>
        ) : (
          <div
            className={
              stacked
                ? 'flex flex-col items-center gap-3 w-full'
                : 'flex flex-row flex-wrap justify-center gap-x-6 gap-y-1'
            }
          >
            {poemLines.map((line, i) => (
              <p
                key={i}
                className={`animate-fade-in ${stacked ? 'leading-relaxed' : ''}`}
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                {line}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

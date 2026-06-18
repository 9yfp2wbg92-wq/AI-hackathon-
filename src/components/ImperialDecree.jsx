import { useEffect } from 'react'
import PoemDisplay from './PoemDisplay'
import ScreenLayout from './ScreenLayout'
import { useAudio } from '../context/AudioProvider'

export default function ImperialDecree({
  type = 'welcome',
  name,
  poemTitle,
  poemLines,
  onShare,
}) {
  const isWelcome = type === 'welcome'
  const { playFarewellCue } = useAudio()

  useEffect(() => {
    if (!isWelcome) {
      playFarewellCue()
    }
  }, [isWelcome, playFarewellCue])

  return (
    <ScreenLayout className="!px-6 md:!px-10">
      <div className="relative w-full max-w-[1600px] h-full flex items-center">
        <div className="decree-paper relative w-full flex flex-row items-stretch gold-particles overflow-hidden">
          <div className="shrink-0 w-[42%] p-8 md:p-10 flex flex-col items-center justify-center border-r border-palace-red/15 animate-fade-in text-center">
            {isWelcome ? (
              <>
                <p className="font-serif text-2xl md:text-3xl text-palace-red tracking-widest font-bold">
                  奉天承运
                </p>
                <p className="font-serif text-2xl md:text-3xl text-palace-red tracking-widest font-bold mt-2">
                  紫禁城诏
                </p>
                <p className="font-serif text-2xl md:text-3xl text-palace-red font-bold my-5 tracking-widest">
                  {name}
                </p>
                <p className="font-serif text-2xl md:text-3xl text-palace-red tracking-widest font-bold">
                  莅临紫禁城
                </p>
              </>
            ) : (
              <>
                <p className="font-serif text-2xl md:text-3xl text-palace-red tracking-widest font-bold">
                  归程笺
                </p>
                <p className="font-serif text-2xl md:text-3xl text-palace-red font-bold my-5 tracking-widest">
                  {name}
                </p>
                <p className="font-serif text-2xl md:text-3xl text-palace-red tracking-widest font-bold">
                  今日宫门之约 · 至此礼成
                </p>
              </>
            )}

            {onShare && (
              <div className="flex flex-row gap-3 justify-center mt-8">
                <button type="button" onClick={onShare} className="btn-palace text-sm py-2 px-5">
                  保存纪念
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-8 md:p-10 flex flex-col justify-center animate-fade-in-up">
            <PoemDisplay
              title={poemTitle}
              lines={poemLines}
              variant={isWelcome ? 'classical' : 'modern'}
              showTopTitle={!isWelcome}
              stacked={!isWelcome}
              centered={!isWelcome}
            />
            {isWelcome && (
              <p className="text-center text-palace-ink/40 text-xs mt-6 tracking-wider">
                紫禁城众生碑 · AI迎宾作诗大屏
              </p>
            )}
          </div>
        </div>
      </div>
    </ScreenLayout>
  )
}

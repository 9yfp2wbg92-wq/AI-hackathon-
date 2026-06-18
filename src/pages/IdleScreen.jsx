import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import SteleScroller from '../components/SteleScroller'
import { getCount } from '../services/storage'
import { getFloatingPoemPool } from '../services/floatingPoems'

export default function IdleScreen() {
  const navigate = useNavigate()
  const [count, setCount] = useState(() => getCount())
  const [poems, setPoems] = useState(() => getFloatingPoemPool())

  useEffect(() => {
    const refresh = () => {
      setCount(getCount())
      setPoems(getFloatingPoemPool())
    }
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])

  return (
    <div className="idle-screen relative h-full w-full overflow-hidden">
      {/* 顶部标题区 */}
      <header className="absolute top-0 left-0 right-0 z-30 flex justify-center pt-10 md:pt-14 px-8 pointer-events-none">
        <div className="relative border-2 border-palace-gold/50 px-8 py-4 bg-palace-ink/40 backdrop-blur-[2px] pointer-events-auto">
          <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-palace-gold/70" />
          <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-palace-gold/70" />
          <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-palace-gold/70" />
          <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-palace-gold/70" />
          <h1 className="font-serif text-3xl md:text-5xl text-palace-gold tracking-[0.3em] font-bold leading-relaxed text-center">
            紫禁城众生碑
          </h1>
        </div>
      </header>

      {/* 诗歌浮动区：固定在标题与底部之间 */}
      <div className="idle-screen__poem-zone absolute left-0 right-0 z-20 px-6 md:px-12">
        <SteleScroller poems={poems} />
      </div>

      {/* 底部计数与按钮 */}
      <footer className="absolute bottom-0 left-0 right-0 z-30 flex flex-col items-center gap-6 pb-10 md:pb-14 pt-8 px-8 bg-gradient-to-t from-palace-ink via-palace-ink/90 to-transparent">
        <div className="text-center">
          <p className="font-serif text-palace-paper/90 text-lg md:text-xl tracking-widest">
            今日已迎接
            <span className="text-palace-gold text-3xl md:text-4xl mx-2 font-bold">{count}</span>
            位来客；故宫以礼相迎，来者皆上宾
          </p>
        </div>
        <div className="flex gap-5">
          <button
            type="button"
            onClick={() => navigate('/welcome')}
            className="btn-palace-filled"
          >
            入宫迎宾
          </button>
          <button
            type="button"
            onClick={() => navigate('/farewell')}
            className="btn-palace"
          >
            离宫送别
          </button>
        </div>
      </footer>
    </div>
  )
}

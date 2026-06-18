import { useRef, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import html2canvas from 'html2canvas'
import PoemDisplay from '../components/PoemDisplay'
import ScreenLayout from '../components/ScreenLayout'
import BackToIdleButton from '../components/BackToIdleButton'
import { getEntryById } from '../services/storage'

export default function ShareCard() {
  const { id } = useParams()
  const cardRef = useRef(null)
  const [entry, setEntry] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const data = getEntryById(id)
    setEntry(data)
  }, [id])

  const handleSave = async () => {
    if (!cardRef.current) return
    setSaving(true)
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#F5F0E6',
        scale: 2,
      })
      const link = document.createElement('a')
      link.download = `紫禁城众生碑-${entry?.name || '纪念'}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      setSaving(false)
    }
  }

  if (!entry) {
    return (
      <>
        <ScreenLayout>
          <div className="text-center">
            <p className="font-serif text-palace-gold text-xl mb-4">未找到纪念记录</p>
          </div>
        </ScreenLayout>
        <BackToIdleButton />
      </>
    )
  }

  const isWelcome = entry.type === 'welcome'

  return (
    <>
      <ScreenLayout>
        <div className="flex flex-row items-center gap-10">
          <div
            ref={cardRef}
            className="decree-paper flex flex-row w-[720px] h-[400px] overflow-hidden"
          >
            <div className="w-[45%] p-8 flex flex-col items-center justify-center border-r border-palace-red/15 text-center">
              <p className="font-serif text-2xl text-palace-red tracking-widest font-bold">
                {isWelcome ? '紫禁城诏' : '归程笺'}
              </p>
              <p className="font-serif text-2xl text-palace-red font-bold my-4 tracking-widest">{entry.name}</p>
              <p className="font-serif text-2xl text-palace-red tracking-widest font-bold">
                {isWelcome ? '莅临紫禁城' : '今日相逢，归程珍重'}
              </p>
            </div>
            <div className="flex-1 p-8 flex flex-col items-center justify-center">
              <PoemDisplay
                title={entry.poemTitle}
                lines={entry.poemLines}
                variant={isWelcome ? 'classical' : 'modern'}
                showTopTitle={!isWelcome}
                stacked={!isWelcome}
                centered
              />
              <p className="text-center text-palace-ink/40 text-xs mt-4 tracking-wider">
                紫禁城众生碑 · {new Date(entry.createdAt).toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-palace-filled disabled:opacity-50"
            >
              {saving ? '保存中…' : '保存为图片'}
            </button>
          </div>
        </div>
      </ScreenLayout>
      <BackToIdleButton />
    </>
  )
}

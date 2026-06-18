import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { maskName, SEED_POEMS } from '../services/storage'
import { poemKey } from '../services/floatingPoems'
import {
  POEM_SLOTS,
  FADE_IN_MS,
  HOLD_MS,
  FADE_OUT_MS,
  SPAWN_GAP_MS,
} from './steleConstants'

const SLOT = POEM_SLOTS[0]
const LIFE_MS = FADE_IN_MS + HOLD_MS + FADE_OUT_MS

function SteleFloatCard({ poem, onFinish }) {
  const [visible, setVisible] = useState(false)
  const doneRef = useRef(false)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  useEffect(() => {
    doneRef.current = false
    const showTimer = setTimeout(() => setVisible(true), 50)
    const hideTimer = setTimeout(() => setVisible(false), FADE_IN_MS + HOLD_MS)
    const finishTimer = setTimeout(() => {
      if (doneRef.current) return
      doneRef.current = true
      onFinishRef.current()
    }, LIFE_MS)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
      clearTimeout(finishTimer)
    }
  }, [poem])

  return (
    <article
      className="stele-float"
      style={{
        top: SLOT.top,
        left: SLOT.left,
        maxWidth: SLOT.maxWidth,
        textAlign: SLOT.textAlign,
        opacity: visible ? 1 : 0,
        transition: `opacity ${FADE_IN_MS}ms ease, transform ${FADE_IN_MS}ms ease`,
        transform: visible ? 'translate(-50%, -50%)' : 'translate(-50%, calc(-50% + 12px))',
      }}
    >
      <p className="stele-float__meta">
        {poem.poemTitle} · {maskName(poem.name)}
      </p>
      <div className="stele-float__lines">
        {poem.poemLines.map((line, index) => (
          <p key={index} className="stele-float__line">
            {line}
          </p>
        ))}
      </div>
    </article>
  )
}

export default function SteleScroller({ poems }) {
  const pool = poems.length > 0 ? poems : SEED_POEMS
  const poolKey = useMemo(
    () => pool.map((poem) => poemKey(poem)).join('|'),
    [pool],
  )

  const [current, setCurrent] = useState(null)
  const indexRef = useRef(0)
  const gapTimerRef = useRef(null)

  const showAt = useCallback(
    (index) => {
      if (!pool.length) return
      const poem = pool[index % pool.length]
      setCurrent({
        poem,
        instanceId: `${poemKey(poem)}-${index}`,
      })
    },
    [pool],
  )

  const handleFinish = useCallback(() => {
    setCurrent(null)
    if (gapTimerRef.current) clearTimeout(gapTimerRef.current)
    gapTimerRef.current = setTimeout(() => {
      indexRef.current += 1
      showAt(indexRef.current)
    }, SPAWN_GAP_MS)
  }, [showAt])

  useEffect(() => {
    indexRef.current = 0
    setCurrent(null)
    if (gapTimerRef.current) clearTimeout(gapTimerRef.current)

    if (pool.length) {
      showAt(0)
    }

    return () => {
      if (gapTimerRef.current) clearTimeout(gapTimerRef.current)
    }
  }, [poolKey, pool.length, showAt])

  if (!pool.length) {
    return (
      <div className="stele-float-layer stele-float-layer--empty">
        <p className="stele-float__placeholder">静待来客题诗……</p>
      </div>
    )
  }

  return (
    <div className="stele-float-layer">
      {current ? (
        <SteleFloatCard
          key={current.instanceId}
          poem={current.poem}
          onFinish={handleFinish}
        />
      ) : null}
    </div>
  )
}

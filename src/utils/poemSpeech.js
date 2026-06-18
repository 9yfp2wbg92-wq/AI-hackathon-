const TTS_CONFIG = {
  lang: 'zh-CN',
  rate: 0.95,
  pitch: 1.05,
  volume: 1,
}

/** 非普通话音色（粤语、港音等） */
const NON_MANDARIN_PATTERN =
  /cantonese|粤语|广东话|广东|香港|hong\s*kong|sin-?ji|zh-hk|yue/i

/** 普通话优先关键词（大陆普通话 / Putonghua） */
const MANDARIN_PATTERN =
  /普通话|mandarin|putonghua|ting-?ting|婷婷|中国大陆|china\s*\(china\)|中文（中国大陆）|zh-cn/i

function hasSpeechSynthesis() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function scoreMandarinVoice(voice) {
  const name = voice.name || ''
  const lang = voice.lang || ''
  const label = `${name} ${lang}`

  if (NON_MANDARIN_PATTERN.test(label)) return -100

  let score = 0
  if (/^zh-CN$/i.test(lang)) score += 60
  else if (/zh-cn/i.test(lang)) score += 50
  if (MANDARIN_PATTERN.test(label)) score += 40
  if (/chinese/i.test(label) && !/hong|cantonese|taiwan/i.test(label)) score += 10
  // 台湾国语可作兜底，优先级低于大陆普通话
  if (/zh-tw|taiwan|meijia|台湾/i.test(label)) score += 15

  return score
}

export function pickMandarinVoice(voices = []) {
  if (!voices.length) return null

  const ranked = voices
    .map((voice) => ({ voice, score: scoreMandarinVoice(voice) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)

  return ranked[0]?.voice ?? null
}

/** @deprecated 使用 pickMandarinVoice */
export const pickChineseVoice = pickMandarinVoice

export function getMandarinVoice() {
  if (!hasSpeechSynthesis()) return null

  try {
    return pickMandarinVoice(window.speechSynthesis.getVoices())
  } catch {
    return null
  }
}

/** @deprecated 使用 getMandarinVoice */
export const getChineseVoice = getMandarinVoice

export function stripPoemTitleMarks(title) {
  return (title || '').replace(/^《|》$/g, '').trim()
}

export function buildPoemSpeechText(poemTitle, poemLines) {
  const title = stripPoemTitleMarks(poemTitle)
  const lines = (poemLines || []).filter(Boolean)
  const parts = []

  if (title) parts.push(title)
  parts.push(...lines)

  if (parts.length === 0) return ''
  return `${parts.join('。')}。`
}

export function cancelPoemSpeech() {
  if (!hasSpeechSynthesis()) return

  try {
    window.speechSynthesis.cancel()
  } catch {
    /* ignore */
  }
}

export function speakPoemText(text, { voice, onStart, onEnd, onError } = {}) {
  if (!text || !hasSpeechSynthesis()) return false

  cancelPoemSpeech()

  try {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = TTS_CONFIG.lang
    utterance.rate = TTS_CONFIG.rate
    utterance.pitch = TTS_CONFIG.pitch
    utterance.volume = TTS_CONFIG.volume

    const resolvedVoice = voice ?? getMandarinVoice()
    if (resolvedVoice) {
      utterance.voice = resolvedVoice
    }

    utterance.onstart = () => onStart?.()
    utterance.onend = () => onEnd?.()
    utterance.onerror = () => {
      onError?.()
      onEnd?.()
    }

    window.speechSynthesis.speak(utterance)
    return true
  } catch {
    onError?.()
    onEnd?.()
    return false
  }
}

export function speakPoem(poemTitle, poemLines, callbacks = {}) {
  const text = buildPoemSpeechText(poemTitle, poemLines)
  if (!text) return false
  return speakPoemText(text, callbacks)
}

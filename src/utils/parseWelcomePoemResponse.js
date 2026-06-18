import { normalizePoemLines, validateQiyanPoem } from './poemFormat'
import { normalizeWelcomePoemTitle } from './normalizeWelcomePoemTitle'

const TITLE_PATTERN = /《[^》]+》/
const SECTION_MARKERS = {
  honorific: /^专属称号[：:]/,
  title: /^诗题[：:]/,
  poem: /^诗句[：:]?$/,
  narration: /^旁白[：:]/,
}

function extractTitle(text) {
  const match = text.match(TITLE_PATTERN)
  return match ? match[0] : ''
}

function stripLabel(line) {
  return line
    .replace(/^专属称号[：:]\s*/, '')
    .replace(/^诗题[：:]\s*/, '')
    .replace(/^旁白[：:]\s*/, '')
    .trim()
}

function isPoemLine(line) {
  if (!line) return false
  if (SECTION_MARKERS.honorific.test(line)) return false
  if (SECTION_MARKERS.title.test(line)) return false
  if (SECTION_MARKERS.poem.test(line)) return false
  if (SECTION_MARKERS.narration.test(line)) return false
  if (line.startsWith('【') || line.startsWith('---')) return false
  if (/^[\d一二三四五六七八九十]+[.、．]/.test(line)) return false
  return true
}

function cleanPoemLine(line) {
  return line
    .replace(/^[\d一二三四五六七八九十]+[.、．)\s]+/, '')
    .replace(/^[，,、\s]+/, '')
    .trim()
}

/**
 * 从 DeepSeek 自由文本回复中解析欢迎诗结构。
 * 兼容 JSON 兜底（模型偶尔仍输出 JSON）。
 */
export function parseWelcomePoemResponse(raw) {
  const text = (raw || '').trim()
  if (!text) {
    throw new Error('empty poem response')
  }

  if (text.startsWith('{')) {
    try {
      const json = JSON.parse(text)
      return {
        honorificTitle: json.honorificTitle || '',
        poemTitle: json.poemTitle || '',
        poemLines: json.poemLines || [],
        narration: json.narration || '',
      }
    } catch {
      // fall through to text parsing
    }
  }

  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  let honorificTitle = ''
  let poemTitle = ''
  const poemLines = []
  let narration = ''
  let inPoemSection = false

  for (const line of lines) {
    if (SECTION_MARKERS.honorific.test(line)) {
      honorificTitle = stripLabel(line)
      inPoemSection = false
      continue
    }

    if (SECTION_MARKERS.title.test(line)) {
      poemTitle = extractTitle(stripLabel(line)) || extractTitle(line)
      inPoemSection = false
      continue
    }

    if (SECTION_MARKERS.poem.test(line)) {
      inPoemSection = true
      continue
    }

    if (SECTION_MARKERS.narration.test(line)) {
      narration = stripLabel(line)
      inPoemSection = false
      continue
    }

    const inlineTitle = extractTitle(line)
    if (!poemTitle && inlineTitle && (line.includes('诗题') || line.startsWith('《'))) {
      poemTitle = inlineTitle
      continue
    }

    if (inPoemSection || isPoemLine(line)) {
      const cleaned = cleanPoemLine(line)
      if (cleaned && poemLines.length < 4) {
        poemLines.push(cleaned)
      }
    }
  }

  if (!poemTitle) {
    poemTitle = extractTitle(text)
  }

  if (poemLines.length === 0) {
    const fallbackLines = lines
      .filter(isPoemLine)
      .map(cleanPoemLine)
      .filter(Boolean)
      .slice(0, 4)
    poemLines.push(...fallbackLines)
  }

  return {
    honorificTitle,
    poemTitle,
    poemLines,
    narration,
  }
}

export function normalizeParsedWelcomeResult(parsed, nickname, options = {}) {
  const poemLines = normalizePoemLines(parsed.poemLines)
  const validation = validateQiyanPoem(poemLines)
  if (!validation.valid) {
    throw new Error(validation.reason)
  }

  const poemTitle = normalizeWelcomePoemTitle(parsed.poemTitle, nickname, options)

  return {
    honorificTitle: (parsed.honorificTitle || '紫禁知音').slice(0, 8),
    poemTitle,
    poemLines: validation.normalized,
    narration: (parsed.narration || '').slice(0, 50),
  }
}

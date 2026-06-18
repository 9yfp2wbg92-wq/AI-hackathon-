import { getStele, SEED_POEMS } from '../services/storage'
import { LEGACY_FALLBACK_LINES } from './poemFallback'
import { isLineTooSimilar, lineConflictsWithPool } from './poemLineSimilarity'
import { normalizePoemLine, normalizePoemLines } from './poemFormat'

/** 常见套句，禁止再次使用 */
export const CLICHE_POEM_LINES = [
  '春风吹过红墙时',
  '恰有远客入宫来',
  '千载风华今犹在',
  '恭迎远客入宫门',
  '六百年宫阙静立',
  '等待每一个故事',
  '玉阶金瓦待人归',
  '紫禁城中又一春',
  '红墙黄瓦映天光',
  '紫禁城中遇知音',
  '夏风拂过宫墙外',
  '远客今朝入禁城',
  '宫门徐开迎贵客',
  '千年风韵入心怀',
  '特开宫门相迎候',
  '赐游宫阙一日恩',
  '且随步履探幽深',
  '此际相逢记一程',
  '珍重再相逢',
  '禁城意正殷',
  '禁城意正长',
  '此际相逢意正浓',
  '相逢今日意正浓',
  '相逢今日好时光',
  '相逢此刻兴尤浓',
  '相逢禁里倍融融',
  '殿前雀语迎远客',
  '殿前雀语迎客至',
  ...LEGACY_FALLBACK_LINES,
]

export function poemSignature(lines) {
  return normalizePoemLines(lines).join('|')
}

export function poemFullSignature(title, lines) {
  const normalizedTitle = (title || '').replace(/[《》\s]/g, '')
  return `${normalizedTitle}::${poemSignature(lines)}`
}

export function getHistoricalLinesByPosition(limitPerPosition = 80) {
  const { entries } = getStele()
  const source = entries.length > 0 ? entries : SEED_POEMS
  const byPosition = [[], [], [], []]

  for (const entry of source) {
    const poemLines = normalizePoemLines(entry.poemLines || entry.lines || [])
    poemLines.forEach((line, index) => {
      if (index < 4 && line) byPosition[index].push(line)
    })
  }

  return byPosition.map((lines) => Array.from(new Set(lines.slice(-limitPerPosition))))
}

export function getUsedFourthLines(limit = 80) {
  return getHistoricalLinesByPosition(limit)[3] || []
}

export function getAllUsedLines(limit = 200) {
  const { entries } = getStele()
  const source = entries.length > 0 ? entries : SEED_POEMS
  const historyLines = []

  for (const entry of source) {
    const poemLines = entry.poemLines || entry.lines || []
    for (const line of poemLines) {
      const normalized = normalizePoemLine(line)
      if (normalized) historyLines.push(normalized)
    }
  }

  const recentHistory = historyLines.slice(-limit)
  return Array.from(new Set([...CLICHE_POEM_LINES, ...recentHistory]))
}

export function getRecentPoemSignatures(limit = 48) {
  const { entries } = getStele()
  return entries
    .map((entry) => poemFullSignature(entry.poemTitle, entry.poemLines || entry.lines))
    .filter(Boolean)
    .slice(-limit)
}

export function findDuplicateLines(lines, usedLines = []) {
  const pool = new Set([...usedLines, ...CLICHE_POEM_LINES])
  const normalized = normalizePoemLines(lines)
  const duplicates = []

  normalized.forEach((line, index) => {
    if (pool.has(line)) {
      duplicates.push({ index: index + 1, line, exact: true })
    }
  })

  return duplicates
}

export function findConflictingLines(lines, usedLines = [], linesByPosition = null) {
  const normalized = normalizePoemLines(lines)
  const exactDuplicates = findDuplicateLines(lines, usedLines)
  const conflicts = [...exactDuplicates]
  const seen = new Set(exactDuplicates.map((item) => `${item.index}:${item.line}`))

  normalized.forEach((line, index) => {
    const lineNumber = index + 1
    const isFourthLine = index === 3
    const positionalPool = linesByPosition?.[index] || []
    const pools = [
      ...positionalPool,
      ...usedLines,
      ...CLICHE_POEM_LINES,
    ]

    for (const historical of pools) {
      if (!isLineTooSimilar(line, historical, { isFourthLine })) continue
      const key = `${lineNumber}:${line}`
      if (seen.has(key)) break
      conflicts.push({
        index: lineNumber,
        line,
        matched: normalizePoemLine(historical),
        exact: line === normalizePoemLine(historical),
        isFourthLine,
      })
      seen.add(key)
      break
    }
  })

  return conflicts
}

export function isDuplicatePoem(title, lines, signatures = []) {
  const sig = poemFullSignature(title, lines)
  const lineSig = poemSignature(lines)
  return signatures.some((existing) => {
    if (existing === sig) return true
    const existingLines = existing.split('::')[1]
    return existingLines && existingLines === lineSig
  })
}

export function hasAnyDuplicateLine(lines, usedLines = []) {
  return findDuplicateLines(lines, usedLines).length > 0
}

export function hasAnyConflictingLine(lines, usedLines = [], linesByPosition = null) {
  return findConflictingLines(lines, usedLines, linesByPosition).length > 0
}

export function getRecentPoemTitles(limit = 48) {
  const { entries } = getStele()
  return entries
    .map((entry) => (entry.poemTitle || entry.title || '').replace(/[《》\s]/g, '').trim())
    .filter(Boolean)
    .slice(-limit)
}

export function formatAvoidTitlesForPrompt(entries) {
  const titles = entries
    .map((entry) => (entry.poemTitle || entry.title || '').replace(/[《》]/g, '').trim())
    .filter(Boolean)
    .slice(-16)

  if (!titles.length) return '（暂无历史诗题，可自由发挥，但须避免「迎X游故宫」等固定壳子）'

  return titles.map((title, index) => `${index + 1}. ${title}`).join('\n')
}

export function createPoemSessionId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function formatAvoidPoemsForPrompt(entries) {
  if (!entries.length) return '（暂无历史诗作，可自由发挥，但仍须避免常见套句）'

  return entries
    .slice(-12)
    .map((entry, index) => {
      const title = entry.poemTitle || entry.title || '无题'
      const lines = (entry.poemLines || entry.lines || []).join(' / ')
      return `${index + 1}. ${title}：${lines}`
    })
    .join('\n')
}

export function formatForbiddenFourthLinesForPrompt(linesByPosition) {
  const fourthLines = (linesByPosition?.[3] || []).slice(-24)
  if (!fourthLines.length) {
    return '（暂无历史第四句，但禁止使用「相逢意正浓」「相逢好时光」等常见套尾）'
  }

  return fourthLines.map((line, index) => `${index + 1}. ${line}`).join('\n')
}

export function formatForbiddenLinesForPrompt(usedLines, linesByPosition = null) {
  if (!usedLines.length && !linesByPosition?.some((lines) => lines.length)) {
    return '（暂无已用诗句）'
  }

  const fourthLines = (linesByPosition?.[3] || []).slice(-24)
  const otherLines = []
  ;(linesByPosition || []).forEach((lines, index) => {
    if (index === 3) return
    otherLines.push(...lines.slice(-12))
  })

  const merged = Array.from(
    new Set([
      ...fourthLines,
      ...otherLines,
      ...usedLines.slice(-36),
    ]),
  ).slice(0, 56)

  const fourthBlock = fourthLines.length
    ? `【已用第四句·严禁相同或仅改一二字】\n${fourthLines
        .map((line, index) => `${index + 1}. ${line}`)
        .join('\n')}\n\n`
    : ''

  const allBlock = `【已用诗句·严禁重复或高度相似】\n${merged
    .map((line, index) => `${index + 1}. ${line}`)
    .join('\n')}`

  return `${fourthBlock}${allBlock}`
}

export { lineConflictsWithPool, isLineTooSimilar }

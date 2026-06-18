export const QIYAN_LINE_LENGTH = 7

export function countHanChars(text) {
  return (text.match(/[\u4e00-\u9fff]/g) || []).length
}

export function normalizePoemLine(line) {
  return (line || '')
    .replace(/[，。、；：！？「」『』（）《》…—·\s]/g, '')
    .trim()
}

export function normalizePoemLines(lines) {
  return (lines || []).map(normalizePoemLine)
}

export function isValidQiyanLine(line) {
  return countHanChars(line) === QIYAN_LINE_LENGTH
}

export function validateQiyanPoem(lines) {
  if (!Array.isArray(lines) || lines.length !== 4) {
    return { valid: false, reason: '诗句不是四句' }
  }

  const normalized = normalizePoemLines(lines)
  const badIndex = normalized.findIndex((line) => !isValidQiyanLine(line))
  if (badIndex >= 0) {
    const len = countHanChars(normalized[badIndex])
    return {
      valid: false,
      reason: `第${badIndex + 1}句应为七言（7字），当前为${len}字：「${normalized[badIndex]}」`,
      normalized,
    }
  }

  return { valid: true, normalized }
}

export function padLineToSeven(line, filler = '情') {
  const chars = (line.match(/[\u4e00-\u9fff]/g) || []).join('')
  if (chars.length >= QIYAN_LINE_LENGTH) {
    return chars.slice(0, QIYAN_LINE_LENGTH)
  }
  return chars.padEnd(QIYAN_LINE_LENGTH, filler)
}

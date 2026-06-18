import { normalizePoemLine } from './poemFormat'
import { charsRhyme, getLineRhymeChar } from './poemRhyme'

/** 迎宾诗常见套话特征——同句命中多个或与历史句共享特征则视为撞句 */
export const CLOSING_SIGNATURE_WORDS = [
  '相逢',
  '意正浓',
  '好时光',
  '兴尤浓',
  '倍融融',
  '入宫门',
  '尽欢',
  '共徜徉',
  '一梦长',
  '亦难忘',
  '记一程',
  '入宫来',
  '待君来',
  '意深长',
  '意自和',
  '入望多',
  '共谁谈',
  '上回廊',
  '记宫墙',
]

const SIMILARITY_THRESHOLD = 0.68
const FOURTH_LINE_SIMILARITY_THRESHOLD = 0.58

export function lineSimilarityScore(a, b) {
  const left = normalizePoemLine(a)
  const right = normalizePoemLine(b)
  if (!left || !right) return 0
  if (left === right) return 1

  let positionMatches = 0
  const maxLen = Math.max(left.length, right.length)
  for (let i = 0; i < Math.min(left.length, right.length); i += 1) {
    if (left[i] === right[i]) positionMatches += 1
  }
  const positionScore = maxLen ? positionMatches / maxLen : 0

  let bigramMatches = 0
  for (let i = 0; i < left.length - 1; i += 1) {
    const bigram = left.slice(i, i + 2)
    if (right.includes(bigram)) bigramMatches += 1
  }
  const bigramScore = left.length > 1 ? bigramMatches / (left.length - 1) : 0

  return Math.max(positionScore, bigramScore * 0.9)
}

function sharedClosingSignatures(a, b) {
  const left = normalizePoemLine(a)
  const right = normalizePoemLine(b)
  return CLOSING_SIGNATURE_WORDS.filter((word) => left.includes(word) && right.includes(word))
}

export function isLineTooSimilar(line, historicalLine, options = {}) {
  const { isFourthLine = false } = options
  const current = normalizePoemLine(line)
  const historical = normalizePoemLine(historicalLine)
  if (!current || !historical) return false
  if (current === historical) return true

  const threshold = isFourthLine ? FOURTH_LINE_SIMILARITY_THRESHOLD : SIMILARITY_THRESHOLD

  if (current.length >= 5 && historical.length >= 5 && current.slice(-4) === historical.slice(-4)) {
    return true
  }

  if (current.length >= 7 && historical.length >= 7 && current.slice(-3) === historical.slice(-3)) {
    return true
  }

  const similarity = lineSimilarityScore(current, historical)
  if (similarity >= threshold) return true

  const sharedSignatures = sharedClosingSignatures(current, historical)
  if (sharedSignatures.length >= 2) return true
  if (sharedSignatures.length >= 1 && similarity >= 0.45) return true

  if (current.includes('相逢') && historical.includes('相逢')) {
    if (charsRhyme(getLineRhymeChar(current), getLineRhymeChar(historical))) return true
    if (similarity >= 0.42) return true
  }

  return false
}

export function lineConflictsWithPool(line, pool, options = {}) {
  return pool.some((historical) => isLineTooSimilar(line, historical, options))
}

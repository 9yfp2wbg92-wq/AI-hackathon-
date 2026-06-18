import {
  BANNED_PHRASES,
  FORBIDDEN_CITY_IMAGERY,
  PROMO_PHRASES,
} from '../config/welcomeFieldLexicon'
import { countHanChars, normalizePoemLines, QIYAN_LINE_LENGTH } from './poemFormat'
import { checkQiyanRhyme } from './poemRhyme'
import { findConflictingLines, isDuplicatePoem } from './poemUniqueness'

function countHit(text, keywords) {
  return keywords.filter((word) => word && text.includes(word)).length
}

function countDistinctHits(text, keywords) {
  return keywords.filter((word) => word && text.includes(word)).length
}

function findRepeatedImagery(text, imageryList) {
  const repeated = []
  for (const word of imageryList) {
    if (!word || word.length < 2) continue
    const first = text.indexOf(word)
    if (first < 0) continue
    const second = text.indexOf(word, first + word.length)
    if (second >= 0) {
      repeated.push(word)
    }
  }
  return repeated
}

export function poemQualityCheck(input) {
  const poemText = `${input.poemTitle || ''} ${(input.poemLines || []).join(' ')}`
  const fullText = `${poemText} ${input.narration || ''}`
  const reasons = []
  let score = 100

  const lines = normalizePoemLines(input.poemLines || [])

  if (lines.length !== 4) {
    score -= 30
    reasons.push('诗句不是四句')
  }

  lines.forEach((line, index) => {
    const len = countHanChars(line)
    if (len !== QIYAN_LINE_LENGTH) {
      score -= 25
      reasons.push(`第${index + 1}句应为七言（${QIYAN_LINE_LENGTH}字），当前为${len}字`)
    }
  })

  const rhymeCheck = checkQiyanRhyme(lines)
  if (!rhymeCheck.valid) {
    score -= 20
    reasons.push(rhymeCheck.reason)
  }

  const weatherKeywords = input.weatherKeywords || []
  const weatherHit = countHit(poemText, weatherKeywords)
  if (weatherHit < 1) {
    score -= 20
    reasons.push('天气线索不足')
  }

  const sceneKeywords = input.sceneKeywords || FORBIDDEN_CITY_IMAGERY
  const sceneHit = countHit(poemText, sceneKeywords)
  if (sceneHit < 2) {
    score -= 20
    reasons.push('故宫意象不足（至少需要 2 个）')
  }

  const allImagery = [
    ...sceneKeywords,
    ...(input.weatherKeywords || []),
    ...(input.userKeywords || []),
  ].filter((word) => word && word.length >= 2)

  const repeatedImagery = findRepeatedImagery(poemText, allImagery)
  if (repeatedImagery.length > 0) {
    score -= repeatedImagery.length * 15
    reasons.push(`意象重复：${repeatedImagery.join('、')}`)
  }

  const userKeywords = input.userKeywords || []
  const userHitInPoem = countDistinctHits(poemText, userKeywords)
  if (userHitInPoem < 2) {
    score -= 15
    reasons.push('诗中融入的用户信息不足（至少需要 2 处）')
  }

  if (input.originPoeticLabel && !fullText.includes(input.originPoeticLabel)) {
    score -= 15
    reasons.push(`地域文化称谓「${input.originPoeticLabel}」未自然融入`)
  }

  const title = (input.poemTitle || '').replace(/[《》]/g, '').trim()
  if (input.nickname && !title.includes(input.nickname)) {
    score -= 30
    reasons.push(`诗题未体现来访者昵称「${input.nickname}」`)
  }

  const genericTitlePatterns = [
    /^迎.+游故宫$/,
    /^迎.+·.+$/,
    /^赠.+君$/,
  ]
  if (genericTitlePatterns.some((pattern) => pattern.test(title))) {
    score -= 25
    reasons.push('诗题过于模板化（迎X游故宫/迎X·Y/赠X君）')
  }

  const usedTitles = input.usedTitles || []
  if (usedTitles.some((used) => used === title)) {
    score -= 40
    reasons.push('诗题与历史诗作重复')
  }

  if (input.recentSignatures?.length && isDuplicatePoem(input.poemTitle, lines, input.recentSignatures)) {
    score -= 40
    reasons.push('与历史诗作重复')
  }

  const usedLines = input.usedLines || []
  const linesByPosition = input.linesByPosition || null
  const conflictingLines = findConflictingLines(lines, usedLines, linesByPosition)
  if (conflictingLines.length > 0) {
    score -= conflictingLines.length * 35
    reasons.push(
      `诗句与历史重复或过于相似：${conflictingLines
        .map((item) =>
          item.exact
            ? `第${item.index}句「${item.line}」`
            : `第${item.index}句「${item.line}」≈「${item.matched}」`,
        )
        .join('、')}`,
    )
  }

  const lineSet = new Set()
  lines.forEach((line, index) => {
    if (lineSet.has(line)) {
      score -= 30
      reasons.push(`第${index + 1}句与本诗其他句子重复`)
    }
    lineSet.add(line)
  })

  const charCounts = new Map()
  lines.join('').split('').forEach((char) => {
    if (/[\u4e00-\u9fff]/.test(char)) {
      charCounts.set(char, (charCounts.get(char) || 0) + 1)
    }
  })
  const overusedChars = [...charCounts.entries()]
    .filter(([, count]) => count >= 4)
    .map(([char]) => char)
  if (overusedChars.length > 0) {
    score -= 10
    reasons.push(`用字重复过多：${overusedChars.join('、')}`)
  }

  if (title.includes('赠') && title.includes('君')) {
    score -= 15
    reasons.push('标题过于老套（赠某某君）')
  }

  const bannedHit = BANNED_PHRASES.filter((phrase) => fullText.includes(phrase))
  if (bannedHit.length > 0) {
    score -= bannedHit.length * 8
    reasons.push(`出现套话：${bannedHit.join('、')}`)
  }

  const promoHit = PROMO_PHRASES.filter((phrase) => fullText.includes(phrase))
  if (promoHit.length > 0) {
    score -= promoHit.length * 10
    reasons.push(`像景区宣传文案：${promoHit.join('、')}`)
  }

  return {
    passed: score >= 70,
    score: Math.max(0, score),
    reasons,
  }
}

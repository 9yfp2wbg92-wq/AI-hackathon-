import { FAREWELL_BANNED_PHRASES } from '../config/farewellFieldLexicon'
import { BANNED_PHRASES, PROMO_PHRASES } from '../config/welcomeFieldLexicon'
import { isDuplicatePoem } from './poemUniqueness'

const MIN_LINES = 5
const MAX_LINES = 10
const MIN_LINE_CHARS = 4
const MAX_LINE_CHARS = 28

function countHit(text, keywords) {
  return keywords.filter((word) => word && word.length >= 2 && text.includes(word)).length
}

function countDistinctHits(text, keywords) {
  return keywords.filter((word) => word && word.length >= 2 && text.includes(word)).length
}

export function farewellQualityCheck(input) {
  const lines = (input.poemLines || [])
    .map((line) => String(line || '').trim())
    .filter(Boolean)
  const fullText = `${input.poemTitle || ''} ${lines.join(' ')}`
  const reasons = []
  let score = 100

  if (lines.length < MIN_LINES) {
    score -= 30
    reasons.push(`归程笺至少 ${MIN_LINES} 行，当前 ${lines.length} 行`)
  }
  if (lines.length > MAX_LINES) {
    score -= 15
    reasons.push(`归程笺不宜超过 ${MAX_LINES} 行`)
  }

  lines.forEach((line, index) => {
    const len = line.replace(/[^\u4e00-\u9fff]/g, '').length
    if (len < MIN_LINE_CHARS) {
      score -= 10
      reasons.push(`第${index + 1}行过短`)
    }
    if (line.length > MAX_LINE_CHARS) {
      score -= 8
      reasons.push(`第${index + 1}行过长`)
    }
  })

  const userKeywords = input.userKeywords || []
  const userHit = countDistinctHits(fullText, userKeywords)
  if (userHit < 1) {
    score -= 25
    reasons.push('未回应访客回答中的关键信息')
  }

  const feeling = input.feeling || ''
  if (feeling && !fullText.includes(feeling)) {
    score -= 10
    reasons.push(`未呼应相遇感受「${feeling}」`)
  }

  const returnHints = ['再来', '再访', '再逢', '再会', '欢迎', '候您', '恭候', '随时', '他日', '明朝', '有空']
  const hasReturnInvite = returnHints.some((hint) => fullText.includes(hint))
  if (!hasReturnInvite) {
    score -= 20
    reasons.push('缺少邀请再访、故宫欢迎之意')
  }

  const wishHints = ['愿', '祝', '盼', '珍重', '平安', '顺遂', '好', '安']
  const hasWish = wishHints.some((hint) => fullText.includes(hint))
  if (!hasWish) {
    score -= 10
    reasons.push('美好祝愿不足')
  }

  if (input.nickname && !fullText.includes(input.nickname)) {
    score -= 15
    reasons.push(`未称呼访客昵称「${input.nickname}」`)
  }

  if (input.recentSignatures?.length && isDuplicatePoem(input.poemTitle, lines, input.recentSignatures)) {
    score -= 40
    reasons.push('与历史归程笺高度重复')
  }

  const lineSet = new Set()
  lines.forEach((line, index) => {
    if (lineSet.has(line)) {
      score -= 20
      reasons.push(`第${index + 1}行与本笺其他句子重复`)
    }
    lineSet.add(line)
  })

  const bannedHit = [...BANNED_PHRASES, ...FAREWELL_BANNED_PHRASES].filter((phrase) =>
    fullText.includes(phrase),
  )
  if (bannedHit.length > 0) {
    score -= bannedHit.length * 8
    reasons.push(`出现套话：${bannedHit.join('、')}`)
  }

  const promoHit = PROMO_PHRASES.filter((phrase) => fullText.includes(phrase))
  if (promoHit.length > 0) {
    score -= promoHit.length * 10
    reasons.push(`像景区宣传文案：${promoHit.join('、')}`)
  }

  const sceneKeywords = input.sceneKeywords || []
  const sceneHit = countHit(fullText, sceneKeywords)
  if (sceneHit < 1) {
    score -= 10
    reasons.push('故宫意象不足')
  }

  return {
    passed: score >= 65,
    score: Math.max(0, score),
    reasons,
  }
}

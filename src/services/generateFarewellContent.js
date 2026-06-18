import { buildImageryPack } from '../config/sceneImageryLexicon'
import {
  buildFarewellKeywords,
  FAREWELL_IMAGERY,
} from '../config/farewellFieldLexicon'
import {
  buildFarewellPlanSystemPrompt,
  buildFarewellPlanUserPrompt,
  buildFarewellRewriteUserPrompt,
  buildFarewellWriteSystemPrompt,
  buildFarewellWriteUserPrompt,
} from '../config/farewellPrompt'
import { farewellFallbackPoems } from '../data/fallbackPoems'
import { farewellQualityCheck } from '../utils/farewellQualityCheck'
import {
  createPoemSessionId,
  findDuplicateLines,
  formatAvoidPoemsForPrompt,
  formatForbiddenLinesForPrompt,
  getAllUsedLines,
  getRecentPoemSignatures,
  hasAnyDuplicateLine,
  isDuplicatePoem,
} from '../utils/poemUniqueness'
import { getSeasonContext, getTimePeriod, getWeatherKey } from '../utils/season'
import { getStele } from './storage'

const API_URL = import.meta.env.VITE_API_URL || '/api/generate'

const WEATHER_DETAIL_SAMPLES = {
  晴: ['晴光映瓦，天朗气清', '日色清朗，云淡风轻', '晴辉满殿，风日和煦'],
  雨: ['微雨润墙，檐滴轻响', '细雨如丝，宫苑含润', '轻雨初歇，殿影愈深'],
  阴: ['薄云低垂，天色静穆', '云影淡淡，宫色愈深', '阴云轻笼，殿宇含幽'],
  雪: ['新雪初霁，琼屑映瓦', '雪意轻寒，宫墙素净', '微雪飘零，禁城如素'],
  风: ['清风徐来，衣袂微扬', '和风过殿，柳影轻摇', '风过宫墙，檐铃细响'],
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function formatLetterTitle(title, nickname) {
  const raw = (title || '').replace(/^《|》$/g, '').trim()
  if (!raw) return `《归程笺·${nickname}》`
  if (raw.includes(nickname)) return raw.startsWith('《') ? raw : `《${raw}》`
  if (raw.includes('归程笺')) return `《${raw}》`
  return `《归程笺·${nickname}》`
}

function buildWeatherDetail(weather, imageryPack) {
  const sample = WEATHER_DETAIL_SAMPLES[weather] || WEATHER_DETAIL_SAMPLES['晴']
  const base = pickRandom(sample)
  const hint = imageryPack.weatherImagery[0]
  return hint ? `${base}，${hint}` : base
}

function normalizeLetterLines(lines) {
  return (lines || [])
    .flatMap((line) => {
      const cleaned = String(line || '')
        .trim()
        .replace(/^[，,、\d.．\s]+/, '')
        .replace(/[，。、；：！？…—\-]+$/g, '')
      if (!cleaned) return []

      const parts = cleaned
        .split(/[，,]/)
        .map((part) => part.trim().replace(/[，。、；：！？…—\-]+$/g, ''))
        .filter((part) => part.length >= 4)

      return parts.length > 1 ? parts : [cleaned]
    })
    .filter(Boolean)
}

function buildFarewellContext(input) {
  const imageryPack = buildImageryPack({
    sceneKey: 'forbidden-city',
    weather: input.weather,
    timePeriod: input.timePeriod,
  })
  const keywords = buildFarewellKeywords(input)
  const { entries } = getStele()
  const usedLines = getAllUsedLines()

  const farewellEntries = entries.filter((e) => e.type === 'farewell')

  return {
    ...input,
    sceneName: '故宫',
    ...keywords,
    weatherImagery: imageryPack.weatherImagery,
    timeImagery: imageryPack.timeImagery,
    sceneKeywords: FAREWELL_IMAGERY,
    sessionId: input.sessionId || createPoemSessionId(),
    avoidPoemsText: formatAvoidPoemsForPrompt(farewellEntries),
    forbiddenLinesText: formatForbiddenLinesForPrompt(usedLines),
    usedLines,
    recentSignatures: getRecentPoemSignatures(),
  }
}

function pickFarewellFallback(input) {
  const candidates = farewellFallbackPoems.filter(
    (item) => !input.feeling || item.forFeeling?.includes(input.feeling) || !item.forFeeling,
  )
  const pool = candidates.length > 0 ? candidates : farewellFallbackPoems
  const template = pickRandom(pool)
  const nickname = input.nickname || '贵客'
  const feeling = input.feeling || '初见'
  const partingWords = input.partingWords || ''

  const lines = template.lines.map((line) =>
    line
      .replace(/\{nickname\}/g, nickname)
      .replace(/\{feeling\}/g, feeling)
      .replace(/\{parting\}/g, partingWords || '这一程'),
  )

  return {
    poemTitle: formatLetterTitle(template.title.replace(/\{nickname\}/g, nickname), nickname),
    poemLines: lines,
  }
}

export function buildFarewellFallbackContent(input) {
  return pickFarewellFallback(input)
}

async function callModel(systemPrompt, userPrompt) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: userPrompt,
      systemPrompt,
      type: 'farewell',
      jsonMode: true,
      provider: 'deepseek',
    }),
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  const data = await response.json()
  const content = data.content || data.text || ''
  if (!content) throw new Error('empty model response')
  return JSON.parse(content)
}

function normalizeFarewellResult(raw, nickname) {
  const poemLines = normalizeLetterLines(raw.poemLines)
  if (poemLines.length < 4) {
    throw new Error('归程笺行数不足')
  }
  return {
    poemTitle: formatLetterTitle(raw.poemTitle, nickname),
    poemLines,
  }
}

function runQualityCheck(ctx, result) {
  return farewellQualityCheck({
    poemTitle: result.poemTitle,
    poemLines: result.poemLines,
    nickname: ctx.nickname,
    feeling: ctx.feeling,
    sceneKeywords: ctx.sceneKeywords,
    userKeywords: ctx.allUserKeywords,
    recentSignatures: ctx.recentSignatures,
    usedLines: ctx.usedLines,
  })
}

async function writeLetter(ctx, plan, previous = null, failureReasons = []) {
  const systemPrompt = buildFarewellWriteSystemPrompt()
  const userPrompt = previous
    ? buildFarewellRewriteUserPrompt(ctx, plan, previous, failureReasons)
    : buildFarewellWriteUserPrompt(ctx, plan)

  return callModel(systemPrompt, userPrompt).then((raw) =>
    normalizeFarewellResult(raw, ctx.nickname),
  )
}

export function answersToFarewellInput(answers) {
  const seasonCtx = getSeasonContext()
  const weather = getWeatherKey()

  return {
    nickname: answers.name || '贵客',
    feeling: answers.feeling || '初见',
    partingWords: answers.partingWords || '',
    weather,
    weatherDetail: seasonCtx.weather,
    season: seasonCtx.season,
    monthLabel: seasonCtx.monthLabel,
    dateLabel: seasonCtx.dateLabel,
    timePeriod: getTimePeriod(),
    sessionId: createPoemSessionId(),
  }
}

function isCleanAiResult(result, ctx) {
  if (!result?.poemLines?.length) return false
  if (isDuplicatePoem(result.poemTitle, result.poemLines, ctx.recentSignatures)) return false
  if (hasAnyDuplicateLine(result.poemLines, ctx.usedLines)) return false
  return true
}

export async function generateFarewellContent(input) {
  const ctx = buildFarewellContext(input)
  const maxAttempts = 4

  try {
    const plan = await callModel(
      buildFarewellPlanSystemPrompt(),
      buildFarewellPlanUserPrompt(ctx),
    )

    let result = null
    let quality = { passed: false, score: 0, reasons: [] }
    let bestResult = null
    let bestQuality = { score: -1, reasons: [] }

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const failureReasons = attempt === 0 ? [] : quality.reasons
        const previous = attempt === 0 ? null : result
        result = await writeLetter(ctx, plan, previous, failureReasons)
        quality = runQualityCheck(ctx, result)
      } catch (attemptError) {
        console.warn('generateFarewellContent attempt failed:', attemptError)
        continue
      }

      if (quality.score > bestQuality.score) {
        bestResult = result
        bestQuality = quality
      }

      if (
        quality.passed &&
        !isDuplicatePoem(result.poemTitle, result.poemLines, ctx.recentSignatures) &&
        !hasAnyDuplicateLine(result.poemLines, ctx.usedLines)
      ) {
        return result
      }
    }

    if (bestResult && bestQuality.score >= 45 && isCleanAiResult(bestResult, ctx)) {
      console.warn(
        'generateFarewellContent using best-effort AI result:',
        bestQuality.reasons.join('; '),
      )
      return bestResult
    }

    const dupes = result ? findDuplicateLines(result.poemLines, ctx.usedLines) : []
    throw new Error(
      dupes.length
        ? `duplicate lines: ${dupes.map((d) => d.line).join(', ')}`
        : `quality check failed: ${(quality.reasons || []).join('; ')}`,
    )
  } catch (error) {
    console.error('generateFarewellContent fallback:', error)
    return buildFarewellFallbackContent(input)
  }
}

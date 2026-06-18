import { resolveOriginPoeticLabel } from '../config/originPoeticMap'
import { buildImageryPack } from '../config/sceneImageryLexicon'
import { buildTitleCandidates } from '../config/titlePatterns'
import {
  buildFieldKeywords,
  EXPECTATION_LEXICON,
  FORBIDDEN_CITY_IMAGERY,
  VISIT_INTENT_LEXICON,
  VISIT_STATUS_LEXICON,
} from '../config/welcomeFieldLexicon'
import {
  buildWelcomeCreativeBrief,
  buildWelcomePoetSystemPrompt,
  buildWelcomePoetUserPrompt,
  buildWelcomeRefineUserPrompt,
} from '../config/welcomePrompt'
import { generateWelcomeTitle } from '../utils/generateWelcomeTitle'
import { pickWelcomeFallbackLines } from '../utils/poemFallback'
import { poemQualityCheck } from '../utils/poemQualityCheck'
import {
  normalizeParsedWelcomeResult,
  parseWelcomePoemResponse,
} from '../utils/parseWelcomePoemResponse'
import {
  createPoemSessionId,
  findConflictingLines,
  formatAvoidPoemsForPrompt,
  formatAvoidTitlesForPrompt,
  formatForbiddenFourthLinesForPrompt,
  formatForbiddenLinesForPrompt,
  getAllUsedLines,
  getHistoricalLinesByPosition,
  getRecentPoemSignatures,
  getRecentPoemTitles,
  hasAnyConflictingLine,
  isDuplicatePoem,
} from '../utils/poemUniqueness'
import { normalizeWelcomePoemTitle } from '../utils/normalizeWelcomePoemTitle'
import { getSeasonContext, getTimePeriod, getWeatherKey } from '../utils/season'
import { getStele } from './storage'

const API_URL = import.meta.env.VITE_API_URL || '/api/generate'

const WEATHER_DETAIL_SAMPLES = {
  晴: ['晴，微风，天朗云淡', '晴光正好，微风和煦', '日色清朗，云淡风轻'],
  雨: ['微雨，檐滴轻响，润色宫墙', '细雨如丝，润红墙', '轻雨初歇，宫苑含润'],
  阴: ['薄云低垂，天色静穆', '云影淡淡，宫色愈深', '阴云轻笼，殿宇含幽'],
  雪: ['新雪初霁，琼屑映瓦', '雪意轻寒，宫墙素净', '微雪飘零，禁城如素'],
  风: ['清风徐来，衣袂微扬', '和风过殿，柳影轻摇', '风过宫墙，檐铃细响'],
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function buildWeatherDetail(weather, imageryPack) {
  const sample = WEATHER_DETAIL_SAMPLES[weather] || WEATHER_DETAIL_SAMPLES['晴']
  const base = pickRandom(sample)
  const hint = imageryPack.weatherImagery[0]
  return hint ? `${base}，${hint}` : base
}

function buildWelcomeContext(input) {
  const imageryPack = buildImageryPack({
    sceneKey: input.sceneKey,
    weather: input.weather,
    timePeriod: input.timePeriod,
  })

  const originPoeticLabel = resolveOriginPoeticLabel(input.origin)
  const fieldKeywords = buildFieldKeywords({ ...input, originPoeticLabel })
  const seasonCtx = getSeasonContext()
  const { entries } = getStele()
  const usedLines = getAllUsedLines()
  const linesByPosition = getHistoricalLinesByPosition()

  const titleCandidates = buildTitleCandidates(
    {
      name: input.nickname,
      scene: '故宫',
      season: input.season || seasonCtx.season,
      weather: input.weather,
      timePeriod: input.timePeriod,
    },
    10,
  )
  const usedTitles = getRecentPoemTitles()

  const ctx = {
    sceneName: '故宫',
    nickname: input.nickname,
    origin: input.origin,
    originPoeticLabel,
    visitStatus: input.visitStatus,
    visitIntent: input.visitIntent,
    expectation: input.expectation,
    weather: input.weather,
    weatherDetail: input.weatherDetail || buildWeatherDetail(input.weather, imageryPack),
    timePeriod: input.timePeriod,
    season: input.season || seasonCtx.season,
    monthLabel: input.monthLabel || seasonCtx.monthLabel,
    dateLabel: input.dateLabel || seasonCtx.dateLabel,
    visitStatusKeywords:
      VISIT_STATUS_LEXICON[input.visitStatus] || [],
    visitIntentKeywords:
      VISIT_INTENT_LEXICON[input.visitIntent] || [],
    expectationKeywords:
      EXPECTATION_LEXICON[input.expectation] || [],
    weatherImagery: imageryPack.weatherImagery,
    timeImagery: imageryPack.timeImagery,
    sceneKeywords: FORBIDDEN_CITY_IMAGERY,
    userKeywords: fieldKeywords.allUserKeywords,
    imageryPack,
    titleCandidates,
    usedTitles,
    sessionId: input.sessionId || createPoemSessionId(),
    avoidPoemsText: formatAvoidPoemsForPrompt(entries),
    avoidTitlesText: formatAvoidTitlesForPrompt(entries),
    forbiddenFourthLinesText: formatForbiddenFourthLinesForPrompt(linesByPosition),
    forbiddenLinesText: formatForbiddenLinesForPrompt(usedLines, linesByPosition),
    usedLines,
    linesByPosition,
    recentSignatures: getRecentPoemSignatures(),
  }

  ctx.creativeBrief = buildWelcomeCreativeBrief(ctx)
  return ctx
}

function formatWelcomeOutput(input, result) {
  return {
    welcomeTitle: generateWelcomeTitle(input.nickname),
    honorificTitle: result.honorificTitle || '紫禁知音',
    poemTitle: result.poemTitle,
    poemLines: result.poemLines,
    narration: (result.narration || '').slice(0, 50),
  }
}

export function buildFallbackContent(input) {
  const ctx = buildWelcomeContext(input)
  const lines = pickWelcomeFallbackLines(ctx.usedLines)

  const narration = ctx.originPoeticLabel
    ? `今日故宫，恭迎${ctx.originPoeticLabel}${input.nickname}！愿此程如愿，尽兴同游。`
    : `今日故宫，恭迎${input.nickname}！六百年宫墙，此刻为你而开。`

  return {
    welcomeTitle: generateWelcomeTitle(input.nickname),
    honorificTitle: '紫禁知音',
    poemTitle: normalizeWelcomePoemTitle('', input.nickname, {
      titleCandidates: ctx.titleCandidates,
      usedTitles: ctx.usedTitles,
    }),
    poemLines: lines,
    narration: narration.slice(0, 50),
  }
}

async function callPoetModel(systemPrompt, userPrompt) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: userPrompt,
      systemPrompt,
      type: 'welcome',
      jsonMode: false,
      provider: 'deepseek',
    }),
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  const data = await response.json()
  const content = data.content || data.text || ''
  if (!content) throw new Error('empty model response')
  return content
}

function runQualityCheck(ctx, result) {
  return poemQualityCheck({
    poemTitle: result.poemTitle,
    poemLines: result.poemLines,
    narration: result.narration,
    nickname: ctx.nickname,
    weatherKeywords: [
      ctx.weather,
      ctx.season,
      ctx.monthLabel,
      ...ctx.weatherImagery,
      ...ctx.imageryPack.timeImagery,
    ],
    sceneKeywords: ctx.sceneKeywords,
    userKeywords: ctx.userKeywords,
    originPoeticLabel: ctx.originPoeticLabel,
    recentSignatures: ctx.recentSignatures,
    usedLines: ctx.usedLines,
    usedTitles: ctx.usedTitles,
    linesByPosition: ctx.linesByPosition,
  })
}

async function writePoem(ctx, previous = null, failureReasons = []) {
  const systemPrompt = buildWelcomePoetSystemPrompt()
  const userPrompt = previous
    ? buildWelcomeRefineUserPrompt(ctx, previous, failureReasons)
    : buildWelcomePoetUserPrompt(ctx)

  const raw = await callPoetModel(systemPrompt, userPrompt)
  const parsed = parseWelcomePoemResponse(raw)
  return normalizeParsedWelcomeResult(parsed, ctx.nickname, {
    titleCandidates: ctx.titleCandidates,
    usedTitles: ctx.usedTitles,
  })
}

export function answersToWelcomeInput(answers) {
  const seasonCtx = getSeasonContext()
  const weather = getWeatherKey()

  return {
    sceneKey: 'forbidden-city',
    nickname: answers.name || '贵客',
    origin: answers.origin || '',
    visitStatus: answers.visitStatus || '初次到访',
    visitIntent: answers.visitIntent || '看宫阙风华',
    expectation: answers.expectation || '红墙与黄瓦',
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
  if (hasAnyConflictingLine(result.poemLines, ctx.usedLines, ctx.linesByPosition)) return false
  const title = (result.poemTitle || '').replace(/[《》]/g, '').trim()
  if (ctx.usedTitles?.includes(title)) return false
  return true
}

export async function generateWelcomeContent(input) {
  const ctx = buildWelcomeContext(input)
  const maxAttempts = 5

  try {
    let result = null
    let quality = { passed: false, score: 0, reasons: [] }
    let bestResult = null
    let bestQuality = { score: -1, reasons: [] }

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const failureReasons = attempt === 0 ? [] : quality.reasons
        const previous = attempt === 0 ? null : result
        result = await writePoem(ctx, previous, failureReasons)
        quality = runQualityCheck(ctx, result)
      } catch (attemptError) {
        console.warn('generateWelcomeContent attempt failed:', attemptError)
        continue
      }

      if (quality.score > bestQuality.score) {
        bestResult = result
        bestQuality = quality
      }

      if (
        quality.passed &&
        !isDuplicatePoem(result.poemTitle, result.poemLines, ctx.recentSignatures) &&
        !hasAnyConflictingLine(result.poemLines, ctx.usedLines, ctx.linesByPosition)
      ) {
        return formatWelcomeOutput(input, result)
      }
    }

    if (bestResult && bestQuality.score >= 60 && isCleanAiResult(bestResult, ctx)) {
      console.warn(
        'generateWelcomeContent using best-effort AI result:',
        bestQuality.reasons.join('; '),
      )
      return formatWelcomeOutput(input, bestResult)
    }

    const dupes = result
      ? findConflictingLines(result.poemLines, ctx.usedLines, ctx.linesByPosition)
      : []
    throw new Error(
      dupes.length
        ? `conflicting lines: ${dupes.map((d) => d.line).join(', ')}`
        : `quality check failed: ${(quality.reasons || []).join('; ')}`,
    )
  } catch (error) {
    console.error('generateWelcomeContent fallback:', error)
    return buildFallbackContent(input)
  }
}

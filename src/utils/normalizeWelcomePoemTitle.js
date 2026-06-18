const GENERIC_TITLE_PATTERNS = [
  /^迎.+游故宫$/,
  /^迎.+·.+$/,
  /^赠.+君$/,
  /^《?迎.+》?$/,
]

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function wrapBookTitle(title) {
  const raw = (title || '').replace(/^《|》$/g, '').trim()
  if (!raw) return ''
  return raw.startsWith('《') ? raw : `《${raw}》`
}

function isGenericTitle(title) {
  const raw = (title || '').replace(/^《|》$/g, '').trim()
  if (!raw) return true
  return GENERIC_TITLE_PATTERNS.some((pattern) => pattern.test(raw))
}

function isUsedTitle(title, usedTitles = []) {
  const raw = (title || '').replace(/^《|》$/g, '').trim()
  if (!raw) return false
  return usedTitles.includes(raw)
}

function weaveNicknameIntoTitle(base, nickname) {
  const strategies = [
    (b, n) => `${b}·${n}`,
    (b, n) => `${n}${b}`,
    (b, n) => `题${n}${b}`,
    (b, n) => `${b}赠${n}`,
    (b, n) => `${n}过${b}`,
    (b, n) => `${b}（${n}）`,
    (b, n) => `与${n}同题${b}`,
  ]
  return pickRandom(strategies)(base, nickname)
}

function pickTitleCandidate(candidates, nickname, usedTitles = []) {
  const pool = (candidates || [])
    .map((item) => String(item || '').trim())
    .filter((item) => item && item.includes(nickname) && !isUsedTitle(item, usedTitles))

  if (pool.length > 0) return pickRandom(pool)

  const fallbackPool = [
    `紫禁城遇${nickname}有作`,
    `${nickname}今日入宫即事`,
    `过故宫赠${nickname}`,
    `宫墙饮马录·${nickname}`,
    `丹墀喜逢${nickname}记`,
    `与${nickname}同游紫禁城`,
    `题${nickname}初谒故宫`,
    `${nickname}入宫口占`,
  ].filter((item) => !isUsedTitle(item, usedTitles))

  return pickRandom(fallbackPool)
}

/**
 * 优先保留 DeepSeek 诗题；仅在缺失、套模板或与历史重复时轻量修正。
 */
export function normalizeWelcomePoemTitle(rawTitle, nickname, options = {}) {
  const { titleCandidates = [], usedTitles = [] } = options
  let base = (rawTitle || '').replace(/^《|》$/g, '').trim()

  if (!base || isGenericTitle(base) || isUsedTitle(base, usedTitles)) {
    base = pickTitleCandidate(titleCandidates, nickname, usedTitles)
  }

  if (nickname && !base.includes(nickname)) {
    base = weaveNicknameIntoTitle(base, nickname)
  }

  if (isUsedTitle(base, usedTitles)) {
    base = pickTitleCandidate(titleCandidates, nickname, usedTitles)
  }

  return wrapBookTitle(base)
}

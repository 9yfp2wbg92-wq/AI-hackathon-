import { SEED_POEMS } from './storage'

function normalizePoem(entry) {
  const poemLines = entry.poemLines || entry.lines || []
  return {
    id: entry.id || '',
    type: entry.type || 'welcome',
    name: entry.name || '贵客',
    poemTitle: entry.poemTitle || entry.title || '《无题》',
    poemLines: Array.isArray(poemLines) ? poemLines.filter(Boolean) : [],
    createdAt: entry.createdAt || '',
    source: entry.source || (String(entry.id || '').startsWith('seed-') ? 'seed' : 'visitor'),
  }
}

function poemKey(poem) {
  if (poem.id) return String(poem.id)
  return `${poem.poemTitle}|${poem.poemLines.join('|')}|${poem.name}`
}

export { poemKey }

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** 合并游客诗 + 种子库，按 id/内容去重；保证至少返回种子诗 */
export function getFloatingPoemPool() {
  let entries = []
  try {
    entries = typeof getSteleEntries === 'function' ? getSteleEntries() : []
  } catch {
    entries = []
  }

  const visitorPoems = entries
    .filter((entry) => !String(entry.id || '').startsWith('seed-'))
    .filter((entry) => entry.type === 'welcome')
    .map((entry) => normalizePoem({ ...entry, source: 'visitor' }))
    .filter((poem) => poem.poemLines.length > 0)

  const seedPoems = SEED_POEMS.map((entry) =>
    normalizePoem({ ...entry, source: 'seed' }),
  ).filter((poem) => poem.poemLines.length > 0)

  const seen = new Set()
  const pool = []

  for (const poem of [...visitorPoems].reverse()) {
    const key = poemKey(poem)
    if (seen.has(key)) continue
    seen.add(key)
    pool.push(poem)
  }

  for (const poem of seedPoems) {
    const key = poemKey(poem)
    if (seen.has(key)) continue
    seen.add(key)
    pool.push(poem)
  }

  return pool.length > 0 ? pool : seedPoems
}

function getSteleEntries() {
  const STORAGE_KEY = 'forbidden-city-stele'
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return [...SEED_POEMS]
  const parsed = JSON.parse(raw)
  return Array.isArray(parsed.entries) ? parsed.entries : [...SEED_POEMS]
}

/** 不重复轮播：屏幕上已有的诗不会重复出现，整池播完再洗牌 */
export function createPoemQueue(pool) {
  const source = pool.length > 0 ? pool : SEED_POEMS.map(normalizePoem)
  let queue = shuffle(source)
  const activeKeys = new Set()

  function markActive(poem) {
    activeKeys.add(poemKey(poem))
  }

  function markInactive(poem) {
    activeKeys.delete(poemKey(poem))
  }

  function refill() {
    const available = source.filter((poem) => !activeKeys.has(poemKey(poem)))
    queue = shuffle(available.length > 0 ? available : source)
  }

  function next() {
    if (!source.length) return null

    for (let i = 0; i < source.length; i += 1) {
      if (!queue.length) refill()
      const candidate = queue.shift()
      if (!candidate) break
      const key = poemKey(candidate)
      if (!activeKeys.has(key)) return candidate
    }

    refill()
    return (
      source.find((poem) => !activeKeys.has(poemKey(poem))) || null
    )
  }

  return { next, markActive, markInactive, poolSize: source.length }
}

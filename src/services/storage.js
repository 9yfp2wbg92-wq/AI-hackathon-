const STORAGE_KEY = 'forbidden-city-stele'

export const SEED_POEMS = [
  {
    id: 'seed-1',
    type: 'welcome',
    name: '远客',
    poemTitle: '《迎客游紫禁城》',
    poemLines: ['晓雾轻笼金水河', '远客初来踏玉阶', '殿前风起檐铃响', '今日相逢意自和'],
    createdAt: '2026-06-17T08:00:00',
  },
  {
    id: 'seed-2',
    type: 'welcome',
    name: '行者',
    poemTitle: '《迎行游紫禁城》',
    poemLines: ['午阳斜照九龙壁', '行者徐行过御道', '宫柳含烟迎远客', '一路风光入望多'],
    createdAt: '2026-06-17T09:00:00',
  },
  {
    id: 'seed-3',
    type: 'welcome',
    name: '游人',
    poemTitle: '《迎游紫禁城》',
    poemLines: ['薄暮丹墀生晚翠', '游人驻足看飞檐', '黄瓦红墙相映里', '千年风月共谁谈'],
    createdAt: '2026-06-17T10:00:00',
  },
  {
    id: 'seed-4',
    type: 'welcome',
    name: '访客',
    poemTitle: '《迎访游紫禁城》',
    poemLines: ['微雨初收润碧瓦', '访客入门见海棠', '禁城深处春犹在', '且随花影上回廊'],
    createdAt: '2026-06-17T11:00:00',
  },
  {
    id: 'seed-5',
    type: 'welcome',
    name: '来客',
    poemTitle: '《迎来游紫禁城》',
    poemLines: ['霜天清朗映金瓦', '来客登阶望殿旁', '御苑风来香满袖', '愿君此去记宫墙'],
    createdAt: '2026-06-17T12:00:00',
  },
]

const defaultData = {
  count: 328,
  entries: [...SEED_POEMS],
}

function sanitizeSteleData(data) {
  const entries = Array.isArray(data.entries) ? data.entries : defaultData.entries
  const cleanedEntries = entries
    .map(normalizePoemEntry)
    .filter((entry) => entry.poemLines.length > 0)

  return {
    count: typeof data.count === 'number' ? data.count : defaultData.count,
    entries: cleanedEntries.length > 0 ? cleanedEntries : [...defaultData.entries],
  }
}

export function getStele() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData))
      return defaultData
    }
    const parsed = JSON.parse(raw)
    const sanitized = sanitizeSteleData(parsed)
    if (JSON.stringify(sanitized) !== JSON.stringify(parsed)) {
      saveStele(sanitized)
    }
    return sanitized
  } catch {
    return defaultData
  }
}

export function saveStele(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function getCount() {
  return getStele().count
}

function normalizePoemEntry(entry) {
  const poemLines = entry.poemLines || entry.lines || []
  return {
    ...entry,
    name: entry.name || '贵客',
    poemTitle: entry.poemTitle || entry.title || '《无题》',
    poemLines: Array.isArray(poemLines) ? poemLines.filter(Boolean) : [],
  }
}

export function getRecentPoems(limit = 10) {
  const { entries = [] } = getStele()
  const source = entries.length > 0 ? entries : SEED_POEMS
  const normalized = source
    .map(normalizePoemEntry)
    .filter((entry) => entry.poemLines.length > 0)
  const pool =
    normalized.length > 0
      ? normalized
      : SEED_POEMS.map(normalizePoemEntry).filter((entry) => entry.poemLines.length > 0)
  return pool.slice(-limit).reverse()
}

export function getEntryById(id) {
  const { entries } = getStele()
  return entries.find((e) => e.id === id)
}

export function addEntry(entry) {
  const normalized = normalizePoemEntry(entry)
  if (!normalized.poemLines.length) {
    return null
  }

  const data = getStele()
  const newEntry = {
    ...normalized,
    type: entry.type || normalized.type || 'welcome',
    id: entry.id || crypto.randomUUID(),
    createdAt: entry.createdAt || new Date().toISOString(),
  }
  data.entries.push(newEntry)
  data.count += 1
  saveStele(data)
  return newEntry
}

export function maskName(name) {
  if (!name || name.length <= 1) return name || '客'
  return name[0] + '*'
}

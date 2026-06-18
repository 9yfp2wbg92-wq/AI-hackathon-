const SEASONS = [
  { months: [12, 1, 2], name: '隆冬', weather: '朔风凛冽、琼花偶降' },
  { months: [3, 4, 5], name: '春', weather: '和风拂面、桃李初绽' },
  { months: [6, 7, 8], name: '夏', weather: '炎光映瓦、蝉鸣绕梁' },
  { months: [9, 10, 11], name: '秋', weather: '金风送爽、天高云淡' },
]

const MONTH_LABELS = [
  '正月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '冬月', '腊月',
]

export function getSeasonContext(date = new Date()) {
  const month = date.getMonth() + 1
  const season = SEASONS.find((s) => s.months.includes(month)) || SEASONS[2]

  return {
    month,
    monthLabel: MONTH_LABELS[date.getMonth()],
    season: season.name,
    weather: season.weather,
    dateLabel: `${date.getFullYear()}年${MONTH_LABELS[date.getMonth()]}${date.getDate()}日`,
  }
}

export function getTimePeriod(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return '上午'
  if (hour >= 12 && hour < 17) return '下午'
  if (hour >= 17 && hour < 19) return '傍晚'
  return '夜晚'
}

export function getWeatherKey(date = new Date()) {
  const month = date.getMonth() + 1
  const season = SEASONS.find((s) => s.months.includes(month))
  if (season?.name === '隆冬') return '雪'
  if (season?.name === '春') return '风'
  if (season?.name === '秋') return '阴'
  return '晴'
}

import { getSeasonContext } from '../utils/season'

export function buildWelcomePrompt(answers) {
  const { name, origin, reason, expectation } = answers
  const guestName = name || '贵客'
  const { monthLabel, season, weather, dateLabel } = getSeasonContext()

  return `你是紫禁城六百年的东道主，以古诗迎宾，不是AI助手。请为来访者创作一首专属迎宾诗。

今日时节：${dateLabel}，${monthLabel}，${season}时节，天象大致为${weather}。
来访者信息：
- 姓名/昵称：${guestName}
- 来自：${origin || '远方'}
- 来访原因：${reason || '游览'}
- 最期待：${expectation || '一切'}

要求：
1. 诗题须融入来访者姓名或昵称，并在其后加"君"等尊称，如《迎${guestName}君》或《赠${guestName}君游紫禁城》
2. 五言或七言古诗，4-8句，合律合韵，对仗工稳，用典自然
3. 诗中应暗合当日季节天象，并自然融入来访者的来历、来意或期待
4. 主旨为东道主盛情欢迎来客，末句点明迎候之意
5. 有红墙黄瓦、宫阙、丹墀等紫禁城意象，典雅庄重
6. 不要出现"AI""科技""领导"等现代词
7. 直接输出，格式如下：
诗题：《……》
诗句：
（每句一行，句末可加标点）`
}

export function parseWelcomeResponse(raw) {
  const lines = raw.trim().split('\n').filter(Boolean)
  let title = ''
  const poemLines = []

  for (const line of lines) {
    if (line.includes('诗题') || line.match(/《.*》/)) {
      const match = line.match(/《[^》]+》/)
      if (match) title = match[0]
    } else if (line.includes('诗句')) {
      continue
    } else if (line.length > 0 && !line.startsWith('诗题')) {
      const cleaned = line.replace(/^[，,、\d.．\s]+/, '').trim()
      if (cleaned) poemLines.push(cleaned)
    }
  }

  if (!title && poemLines.length > 0) {
    title = '《游紫禁城》'
  }

  return { title, lines: poemLines, raw }
}

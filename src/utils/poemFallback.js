import { padLineToSeven, QIYAN_LINE_LENGTH, normalizePoemLine } from './poemFormat'
import { lineConflictsWithPool } from './poemLineSimilarity'
import { charsRhyme, checkQiyanRhyme, getLineRhymeChar } from './poemRhyme'

/** 旧版模板曾产出的句式，永久禁止复用 */
export const LEGACY_FALLBACK_LINES = [
  '日影照晚照映宫',
  '相伴御道趁夜色',
  '迎哇客至太和门',
  '日影风拂殿影长',
  '晴光照红墙映宫',
  '春深初来入禁城',
  '同游御道趁晨光',
  '迎贵客至太和门',
  '晴风拂殿影长',
  '晨光照玉阶生暖',
  '初见见紫禁开颜',
  '为贵客留好时光',
  '红墙色映金瓦光',
  '同游宫苑步声扬',
  '晴光照红墙意悠',
  '今日相逢在红墙',
  '贵来客踏宫霜',
  '初来游禁城尽欢',
  '同游红墙共徜徉',
]

/** 预校验的七言绝句兜底库（每首四句，第 2、4 句押韵；各句尽量不重复） */
export const WELCOME_FALLBACK_QUATRAINS = [
  ['禁城徐启玉阶门', '红墙影里遇春风', '殿前雀语迎远客', '此际相逢意正浓'],
  ['晨光洒满禁城空', '远客初来趁晓风', '玉阶平铺迎客履', '今朝入苑兴无穷'],
  ['薄暮丹墀映晚光', '游人徐步过回廊', '六百年间风物在', '都付斜阳一梦长'],
  ['金瓦映日照宫墙', '风过檐铃韵更长', '御道尘轻人影动', '留连宫苑晚风凉'],
  ['雪后琼屑映红墙', '禁苑风来梅初扬', '踏雪徐行过御道', '此游入梦亦难忘'],
  ['风过宫门侵晚照', '游人缓步上回廊', '黄瓦红墙依旧在', '归时犹记晚钟响'],
  ['御苑海棠初破萼', '尘轻辇路趁晓风', '为迎远客门先启', '满院清芬待客踪'],
  ['初游禁城人意满', '徐行御道趁东风', '六百年风云未改', '今朝相见喜融融'],
  ['晓雾轻笼金水河', '远客初来踏玉阶', '殿前风起檐铃响', '今日相逢意自和'],
  ['午阳斜照九龙壁', '行者徐行过御道', '宫柳含烟迎远客', '一路风光入望多'],
  ['薄暮丹墀生晚翠', '游人驻足看飞檐', '黄瓦红墙相映里', '千年风月共谁谈'],
  ['微雨初收润碧瓦', '访客入门见海棠', '禁城深处春犹在', '且随花影上回廊'],
  ['霜天清朗映金瓦', '来客登阶望殿旁', '御苑风来香满袖', '愿君此去记宫墙'],
  ['宫阙沉沉曙色开', '新来客至御门来', '金瓦流光映袍袖', '初游禁苑笑颜开'],
  ['斜阳影里玉阶长', '远人徐步入宫墙', '檐前新燕穿帘过', '今日同游意未央'],
  ['云开日暖照丹墀', '贵客初临趁午曦', '御苑花开香满径', '此行应记好风时'],
  ['暮色苍茫宫树深', '游人缓步听钟音', '红墙静立如相待', '别后犹思再访心'],
  ['细雨初晴润禁城', '来客登阶看晚晴', '殿角风铃传古意', '今朝同赏一番清'],
  ['初日照临金水桥', '远客徐行过御桥', '宫花影里人含笑', '此日同游兴自高'],
  ['晚风送爽过宫门', '来客初登玉殿阶', '六百年间多少事', '都向眼前缓缓来'],
]

export const FAREWELL_FALLBACK_QUATRAINS = [
  ['日影斜移出禁城', '回头犹见殿分明', '游踪今日成陈迹', '珍重他年再此行'],
  ['晚风送客出宫门', '殿影依依伴去人', '一步一回顾禁苑', '别情深处有余温'],
  ['斜阳落在玉阶前', '游人将去意悠然', '明朝路远各南北', '莫忘今朝共一天'],
  ['禁城深处暮钟传', '客子将行意惘然', '红墙黄瓦依旧在', '珍重明朝再结缘'],
  ['风拂宫墙送晚晖', '游人缓步出宫墙', '回首禁城烟雨里', '别时方觉意深长'],
  ['薄暮归鸦掠殿旁', '游人今日别宫墙', '愿君前路皆平坦', '莫负相逢此一场'],
  ['御苑风来送客行', '宫门渐掩暮云生', '此游虽尽情无尽', '珍重明朝再入城'],
]

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function isValidQuatrain(lines) {
  if (!Array.isArray(lines) || lines.length !== 4) return false
  const normalized = lines.map(normalizePoemLine)
  if (normalized.some((line) => line.length !== QIYAN_LINE_LENGTH)) return false
  return checkQiyanRhyme(normalized).valid
}

function lineIsBlocked(line, usedLines, lineIndex) {
  const normalized = normalizePoemLine(line)
  if (!normalized) return true
  return lineConflictsWithPool(normalized, usedLines, {
    isFourthLine: lineIndex === 3,
  })
}

function quatrainIsBlocked(lines, usedLines) {
  return lines.some((line, index) => lineIsBlocked(line, usedLines, index))
}

function collectLinesByIndex(validSets) {
  const byIndex = [[], [], [], []]
  validSets.forEach((quatrain) => {
    quatrain.map(normalizePoemLine).forEach((line, index) => {
      if (!byIndex[index].includes(line)) byIndex[index].push(line)
    })
  })
  return byIndex
}

function assembleRhymingQuatrain(validSets, usedLines) {
  const byIndex = collectLinesByIndex(validSets)

  for (let attempt = 0; attempt < 300; attempt += 1) {
    const line0 = pickRandom(byIndex[0])
    const line1 = pickRandom(byIndex[1])
    const line2 = pickRandom(byIndex[2])
    const rhymeTarget = getLineRhymeChar(line1)
    const fourthCandidates = byIndex[3].filter((line) =>
      charsRhyme(getLineRhymeChar(line), rhymeTarget),
    )
    if (!fourthCandidates.length) continue

    const line3 = pickRandom(fourthCandidates)
    const lines = [line0, line1, line2, line3]
    if (!isValidQuatrain(lines)) continue
    if (quatrainIsBlocked(lines, usedLines)) continue
    if (new Set(lines).size !== 4) continue
    return lines
  }

  return null
}

/**
 * 从预置绝句库中选取一首未与历史撞句的诗。
 * 若整首均撞句，则按韵脚规则拼装未用过的句子。
 */
export function pickFallbackQuatrain(quatrains, usedLines) {
  const validSets = quatrains.filter(isValidQuatrain)

  for (const candidate of shuffle(validSets)) {
    const lines = candidate.map(normalizePoemLine)
    if (!quatrainIsBlocked(lines, usedLines)) {
      return lines
    }
  }

  const assembled = assembleRhymingQuatrain(validSets, usedLines)
  if (assembled) return assembled

  const token = Date.now().toString(36).slice(-4)
  const filler = [
    padLineToSeven(`宫墙${token}`, '风'),
    padLineToSeven(`御道${token}`, '长'),
    padLineToSeven(`丹墀${token}`, '光'),
    padLineToSeven(`禁城${token}`, '浓'),
  ]
  return filler
}

export function pickWelcomeFallbackLines(usedLines) {
  return pickFallbackQuatrain(WELCOME_FALLBACK_QUATRAINS, usedLines)
}

export function pickFarewellFallbackLines(usedLines) {
  return pickFallbackQuatrain(FAREWELL_FALLBACK_QUATRAINS, usedLines)
}

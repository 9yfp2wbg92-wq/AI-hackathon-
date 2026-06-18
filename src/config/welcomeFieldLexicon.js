export const VISIT_STATUS_LEXICON = {
  初次到访: ['初见', '初谒', '初游', '初入', '乍到'],
  旧地重游: ['重来', '重过', '再入', '旧游', '重逢'],
}

export const VISIT_INTENT_LEXICON = {
  看宫阙风华: ['宫阙', '殿宇', '风华', '宫城', '楼阁'],
  寻旧事文脉: ['问古', '寻旧', '旧事', '故闻', '文脉'],
  陪亲友同游: ['同行', '同游', '相伴', '并肩', '共赏'],
  圆一个念想: ['夙愿', '所念', '旧愿', '如愿', '心愿'],
}

export const EXPECTATION_LEXICON = {
  红墙与黄瓦: ['红墙', '金瓦', '宫墙'],
  殿宇与飞檐: ['飞檐', '殿影', '玉阶'],
  文物与旧事: ['故物', '旧器', '往事', '遗痕'],
  宫苑风物与四时光影: ['海棠', '宫柳', '春深', '晚照', '晨光'],
}

export const FORBIDDEN_CITY_IMAGERY = [
  '红墙',
  '金瓦',
  '飞檐',
  '玉阶',
  '宫灯',
  '御道',
  '殿影',
  '海棠',
  '宫柳',
  '禁城',
  '春深',
  '晚照',
  '晨光',
]

export const BANNED_PHRASES = [
  '春风拂面',
  '美景如画',
  '诗意盎然',
  '宾至如归',
  '莅临指导',
  '热烈欢迎',
  '令人陶醉',
]

export const PROMO_PHRASES = [
  '世界文化遗产',
  '著名景区',
  '必游之地',
  '旅游胜地',
  'AAAA',
  '门票',
  '导游讲解',
  '打卡圣地',
]

export function getLexiconWords(map, key) {
  return map[key] || []
}

export function buildFieldKeywords(input) {
  const visitStatusWords = getLexiconWords(VISIT_STATUS_LEXICON, input.visitStatus)
  const visitIntentWords = getLexiconWords(VISIT_INTENT_LEXICON, input.visitIntent)
  const expectationWords = getLexiconWords(EXPECTATION_LEXICON, input.expectation)

  return {
    visitStatusWords,
    visitIntentWords,
    expectationWords,
    allUserKeywords: Array.from(
      new Set([
        input.nickname,
        ...visitStatusWords,
        ...visitIntentWords,
        ...expectationWords,
        ...(input.originPoeticLabel ? [input.originPoeticLabel] : []),
      ].filter(Boolean)),
    ),
  }
}

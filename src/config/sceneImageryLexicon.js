export const WEATHER_LEXICON = {
  晴: ['晴光', '日影', '天朗', '云淡', '暖照', '轻晖'],
  雨: ['微雨', '清润', '檐滴', '烟雨', '湿云', '雨丝'],
  阴: ['薄云', '轻寒', '云影', '静色', '天低', '淡霭'],
  雪: ['新雪', '玉尘', '寒光', '素影', '琼屑', '雪意'],
  风: ['清风', '晚风', '徐吹', '风过', '衣动', '风轻'],
}

export const TIME_PERIOD_LEXICON = {
  上午: ['晨光', '晓色', '清晖', '早晴'],
  下午: ['午照', '日暖', '晴昼', '光盛'],
  傍晚: ['晚照', '暮色', '斜晖', '霞影'],
  夜晚: ['夜色', '灯影', '月华', '星光'],
}

export const SCENE_LEXICON = {
  'forbidden-city': {
    label: '故宫',
    season: '春',
    atmosphere: '庄重、典雅、雍容、含蓄',
    imagery: ['红墙', '金瓦', '宫灯', '御道', '飞檐', '玉阶', '殿影', '海棠', '宫柳', '禁城'],
    welcomeTone: '像古都主人迎接远客，隆重而有分寸',
    poemTone: '古雅、典丽、有画面感，避免空泛赞美',
  },
  'science-museum': {
    label: '科技馆',
    season: '夏',
    atmosphere: '未来、好奇、明亮、探索感',
    imagery: ['穹顶', '星轨', '流光', '光幕', '粒子', '回廊', '星图', '银辉', '云幕', '微光'],
    welcomeTone: '像未来空间的智能馆主，亲切而惊艳',
    poemTone: '带一点科技意象，但保持中文诗意，不要科幻术语堆砌',
  },
  'music-festival': {
    label: '音乐节',
    season: '夏',
    atmosphere: '热烈、自由、浪漫、群体共鸣',
    imagery: ['晚风', '灯海', '鼓点', '弦声', '人潮', '旷野', '舞台', '暮色', '烟火', '星野'],
    welcomeTone: '像一场盛会主动拥抱来者，热烈但不吵闹',
    poemTone: '松弛、灵动、有节奏感，带现场氛围',
  },
}

export function pickRandomWords(words, count = 3) {
  const shuffled = [...words].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export function buildImageryPack(input) {
  const scene = SCENE_LEXICON[input.sceneKey]
  const weatherWords = WEATHER_LEXICON[input.weather] || WEATHER_LEXICON['晴']
  const timeWords = TIME_PERIOD_LEXICON[input.timePeriod] || TIME_PERIOD_LEXICON['上午']

  return {
    sceneLabel: scene.label,
    season: scene.season,
    atmosphere: scene.atmosphere,
    sceneImagery: pickRandomWords(scene.imagery, 4),
    weatherImagery: pickRandomWords(weatherWords, 2),
    timeImagery: pickRandomWords(timeWords, 2),
    welcomeTone: scene.welcomeTone,
    poemTone: scene.poemTone,
  }
}

export const HIGHLIGHT_LEXICON = {
  一座宫殿: ['殿宇', '宫阙', '玉阶', '飞檐', '丹墀'],
  一件文物: ['古器', '遗珍', '旧物', '铜鼎', '瓷韵'],
  一段历史: ['旧事', '往事', '史痕', '尘烟', '故闻'],
  一张照片: ['留影', '光影', '镜中', '定格', '一瞬'],
  一处风景: ['晚照', '宫柳', '红墙', '檐影', '风物'],
}

export const FEELING_LEXICON = {
  初见: ['初见', '乍逢', '初晤', '初识', '初来'],
  重逢: ['重逢', '再逢', '旧晤', '重过', '再遇'],
  奇遇: ['奇遇', '偶逢', '巧遇', '邂逅', '奇缘'],
  故事: ['故事', '篇章', '一段', '情节', '叙事'],
  梦境: ['如梦', '幻境', '幽梦', '似梦', '梦境'],
}

export const LEAVE_BEHIND_LEXICON = {
  一个名字: ['名姓', '芳名', '名字', '署名', '留名'],
  一个愿望: ['心愿', '夙愿', '祈愿', '所愿', '愿望'],
  一份好运: ['吉兆', '福缘', '祥瑞', '好运', '佳兆'],
  一段回忆: ['回忆', '记忆', '旧忆', '忆念', '追念'],
  一句悄悄话: ['私语', '心语', '低语', '悄言', '密语'],
}

export const ENDING_LEXICON = {
  未完待续: ['未完', '待续', '来期', '再续'],
  后会有期: ['后会', '有期', '再逢', '再会'],
  不虚此行: ['不虚', '此行', '无负', '不负'],
  来日再见: ['来日', '再见', '他日', '再晤'],
  此刻刚好: ['此刻', '刚好', '正好', '恰是'],
}

export const FAREWELL_IMAGERY = [
  '红墙',
  '金瓦',
  '宫门',
  '御道',
  '晚照',
  '归途',
  '宫灯',
  '檐铃',
  '丹墀',
  '禁城',
  '斜阳',
  '暮色',
]

export const FAREWELL_BANNED_PHRASES = [
  '春风拂面',
  '美景如画',
  '诗意盎然',
  '宾至如归',
  '令人陶醉',
  '人工智能',
  'AI',
  '科技',
]

export function buildFarewellKeywords(input) {
  const feelingWords = FEELING_LEXICON[input.feeling] || []
  const partingWordChars = (input.partingWords || '')
    .replace(/[，。、；：！？\s]/g, '')
    .split('')
    .filter(Boolean)

  return {
    feelingWords,
    partingWordChars,
    allUserKeywords: Array.from(
      new Set([
        input.nickname,
        input.feeling,
        input.partingWords,
        ...feelingWords,
        ...partingWordChars,
      ].filter(Boolean)),
    ),
  }
}

const WEIGHTED_NEUTRAL_TITLES = [
  '贵宾',
  '贵宾',
  '贵客',
  '贵客',
  '上宾',
  '上宾',
  '来宾',
  '来宾',
  '阁下',
  '雅客',
  '领导',
]

/** 稳重礼宾风 */
const FORMAL_WITH_TITLE = [
  '故宫今日恭候{name}{title}到来',
  '紫禁城热忱欢迎{name}{title}前来观览',
  '恭迎{name}{title}驾临故宫雅鉴',
  '欢迎{name}{title}来到故宫',
  '恭迎{name}{title}入宫观景',
  '故宫恭候{name}{title}前来一会',
  '宫墙有意，恭候{name}{title}前来',
  '热烈欢迎{name}{title}莅临故宫',
]

const FORMAL_NO_TITLE = [
  '紫禁城今日见{name}',
  '今日故宫，与{name}相逢',
  '故宫全体宫墙，欢迎{name}到访',
  '宫门为{name}而开',
  '今日紫禁城，恭迎{name}',
  '{name}今日入宫',
]

const FORMAL_TEAM = [
  '欢迎{name}诸位贵宾来到故宫',
  '故宫今日恭候{name}到来',
  '宫门已启，恭迎{name}入宫同游',
  '紫禁城欢迎{name}一行来访',
  '今日故宫，与{name}相逢',
  '欢迎{name}雅集入宫观览',
]

/** 贵宾到访风 */
const VIP_WITH_TITLE = [
  '欢迎{name}{title}亲临紫禁城巡礼',
  '宫门已启，恭迎{name}{title}入场',
  '今日紫禁城头号贵宾：{name}{title}',
  '经故宫认证，{name}{title}今日上宾',
  '热烈欢迎{name}{title}莅临紫禁城',
  '今日故宫，为{name}{title}备下盛情',
]

const VIP_NO_TITLE = [
  '今日有幸迎{name}',
  '{name}大驾光临，故宫生辉',
  '紫禁城今日因{name}而格外明亮',
  '特邀{name}入宫一游',
  '今日故宫，为{name}备下盛情',
  '{name}到访，满宫皆喜',
]

const VIP_TEAM = [
  '恭迎{name}莅临紫禁城',
  '热烈欢迎{name}一行入故宫',
  '今日故宫，喜迎{name}',
  '紫禁城恭候{name}到访',
  '恭请{name}入宫同游',
  '故宫开门，迎{name}入禁城',
]

/** 古雅仪式风 */
const CLASSICAL_WITH_TITLE = [
  '今日宫门，为{name}{title}而启',
  '为迎{name}{title}，故宫添一段清光',
  '今日紫禁城，为{name}{title}留一程风景',
  '今日故宫，与{name}{title}相逢',
  '紫禁城门，为{name}{title}而开',
  '丹墀之上，恭候{name}{title}',
]

const CLASSICAL_NO_TITLE = [
  '紫禁城门，为{name}而开',
  '丹墀之上，恭候{name}',
  '红墙黄瓦间，迎{name}',
  '宫阙深深，待{name}来',
  '金水河畔，{name}入禁城',
  '六百载宫阙，今日迎{name}',
]

const CLASSICAL_TEAM = [
  '紫禁城门，为{name}而开',
  '丹墀之上，恭候{name}',
  '红墙黄瓦间，迎{name}',
  '宫阙深深，待{name}来',
  '金水河畔，{name}入禁城',
  '六百载宫阙，今日迎{name}',
]

/** 稍带夸张传播风 */
const VIRAL_WITH_TITLE = [
  '全场请看，{name}{title}已抵达故宫',
  '这一刻，故宫为{name}{title}而亮',
  '注意看，{name}{title}走进了紫禁城',
  '今日故宫高光时刻：{name}{title}',
  '全紫禁城注目：{name}{title}到了',
  '镜头对准，{name}{title}入宫啦',
]

const VIRAL_NO_TITLE = [
  '这一刻，故宫为{name}而亮',
  '注意看，{name}走进了紫禁城',
  '今日故宫高光时刻：{name}',
  '全紫禁城注目：{name}到了',
  '故宫今日最靓的客：{name}',
  '镜头对准，{name}入宫啦',
]

const VIRAL_TEAM = [
  '这一刻，故宫为{name}而亮',
  '注意看，{name}走进了紫禁城',
  '今日故宫高光时刻：{name}',
  '全紫禁城注目：{name}到了',
  '故宫今日最靓的客：{name}',
  '镜头对准，{name}入宫啦',
]

const STYLE_POOLS = {
  formal: {
    withTitle: FORMAL_WITH_TITLE,
    noTitle: FORMAL_NO_TITLE,
    team: FORMAL_TEAM,
  },
  vip: {
    withTitle: VIP_WITH_TITLE,
    noTitle: VIP_NO_TITLE,
    team: VIP_TEAM,
  },
  classical: {
    withTitle: CLASSICAL_WITH_TITLE,
    noTitle: CLASSICAL_NO_TITLE,
    team: CLASSICAL_TEAM,
  },
  viral: {
    withTitle: VIRAL_WITH_TITLE,
    noTitle: VIRAL_NO_TITLE,
    team: VIRAL_TEAM,
  },
}

const STYLE_KEYS = Object.keys(STYLE_POOLS)

function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function normalizeName(name) {
  return (name || '').trim().replace(/\s+/g, '')
}

function looksLikeTeamName(name) {
  return /队|团|团队|小队|联盟|社|组合|工作室|俱乐部/.test(name)
}

function alreadyHasHonorific(name) {
  return /老师|总|总监|博士|教授|先生|女士|经理|同学|老板/.test(name)
}

function shouldUseNoTitleTemplate(name) {
  return name.length >= 5 || alreadyHasHonorific(name)
}

function pickNeutralTitle() {
  return randomPick(WEIGHTED_NEUTRAL_TITLES)
}

function pickStylePool() {
  return STYLE_POOLS[randomPick(STYLE_KEYS)]
}

function fillTemplate(template, name, title) {
  return template
    .replaceAll('{name}', name)
    .replaceAll('{title}', title || '')
}

/**
 * 仅根据昵称生成大屏欢迎语，中性称呼、无性别判断。
 */
export function generateWelcomeTitle(name) {
  const rawName = normalizeName(name)
  const cleanName = rawName || '贵客'
  const stylePool = pickStylePool()

  if (looksLikeTeamName(cleanName)) {
    const template = randomPick(stylePool.team)
    return fillTemplate(template, cleanName, '')
  }

  if (!rawName || shouldUseNoTitleTemplate(cleanName)) {
    const template = randomPick(stylePool.noTitle)
    return fillTemplate(template, cleanName, '')
  }

  const title = pickNeutralTitle()
  const useNoTitlePool = Math.random() < 0.25
  const template = randomPick(
    useNoTitlePool ? stylePool.noTitle : stylePool.withTitle,
  )

  return fillTemplate(template, cleanName, title)
}

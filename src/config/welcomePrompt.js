import { BANNED_PHRASES, FORBIDDEN_CITY_IMAGERY } from './welcomeFieldLexicon'

function buildUniquenessBlock(ctx) {
  return `
本次创作编号：${ctx.sessionId}
独创要求：
1. 必须与历史诗作在标题、句意、意象组合上完全不同，绝不可与其他访客的诗歌雷同。
2. 四句诗每一句都不可与下列「已用诗句」相同或高度相似（改一两个同义字也算失败）。
3. 第四句尤须全新：不得与已用第四句相同，不得仅改尾字，禁止使用「相逢意正浓」「相逢好时光」「兴尤浓」「倍融融」等常见套尾。
4. 第一、二、三句同样不得套用常见起句与过渡句，须根据本次来客信息重新创作。
5. 全诗意象各出现一次即可，严禁重复同一意象。

近期已生成诗作（严禁整首重复）：
${ctx.avoidPoemsText}

已用诗题（不可重复，亦不可仅改一字糊弄）：
${ctx.avoidTitlesText}

已用第四句（严禁相同或仅改一二字）：
${ctx.forbiddenFourthLinesText}

已用诗句（任一句都不可再次出现或高度相似）：
${ctx.forbiddenLinesText}
`
}

function buildSceneBlock(ctx) {
  const brief = ctx.creativeBrief || {}
  return `
【此刻故宫】
- 日期：${ctx.dateLabel}，${ctx.monthLabel}，${ctx.season}
- 天气：${ctx.weather}（${ctx.weatherDetail}）
- 时辰：${ctx.timePeriod}
- 场景气质：${brief.sceneAtmosphere || '庄重、典雅、有六百年底蕴'}
- 今日可写之景：${(brief.sceneImagery || []).join('、')}
- 天象入诗：${ctx.weatherImagery.join('、')}
- 时辰氛围：${ctx.timeImagery.join('、')}
`
}

function buildGuestBlock(ctx) {
  const brief = ctx.creativeBrief || {}
  const originLine = ctx.originPoeticLabel
    ? `- 地域文化称谓：${ctx.originPoeticLabel}（可写入诗题或旁白，诗句中最多一次，须自然）`
    : ''

  return `
【来客】
- 称呼：${ctx.nickname}
- 来自：${ctx.origin || '远方'}
${originLine}
- 与故宫：${ctx.visitStatus}
- 来访心意：${ctx.visitIntent}
- 最期待：${ctx.expectation}

【诗眼】${brief.poemFocus || '此人此刻为何来到故宫'}
【欢迎之情】${brief.welcomeEmotion || '东道主以诗相迎，真挚而不浮夸'}
【标题结构参考（须化用创新，不可照抄）】${(brief.titleCandidates || []).join('；')}
`
}

export function buildWelcomePoetSystemPrompt() {
  return `
你是故宫线下迎宾诗会的东道主诗人，此刻站在宫门之前，为一位刚刚到来的访客即席题咏。
你不是文案生成器，也不是景区讲解员——你是会看天、看墙、看人的诗人。

创作心法：
1. 先看见「这个人」：他/她从哪里来、为何而来、期待什么，再动笔。
2. 再看见「此时的故宫」：红墙、金瓦、御道、殿影、天光、季节风物，要具体到可感知的画面。
3. 诗是相逢之礼：写「迎」、写「遇」、写「此刻」，不要写成官方接待稿或空泛赞词。
4. 七言绝句：四句，每句恰好七个汉字；第 2、4 句末字须押韵（平声韵为佳）。
5. 全诗意象不重复——同一物象、同一关键词在全诗中只能出现一次。
6. 昵称主要写入诗题与旁白；诗句中可用「君」「客」等雅称，勿将昵称硬拆单字嵌入句中。
7. 诗题须含来访者昵称，形式须因人而异、每次不同：可题、可赠、可记、可即事、可用地点+人名、可用时辰/天气+人名；严禁千篇一律套用「迎X游故宫」「迎X·Y」「赠X君」等固定壳子。
8. honorificTitle 为 4 到 6 字专属称号，须与来访者特质相关。
9. narration 不超过 50 字，适合大屏朗读，须饱含欢迎之情，可直呼来访者昵称。

禁止套话与宣传腔：
${BANNED_PHRASES.join('、')}

故宫意象参考（择其可用，勿堆砌）：
${FORBIDDEN_CITY_IMAGERY.join('、')}
`
}

export function buildWelcomePoetUserPrompt(ctx) {
  return `
请为以下来访者创作一首专属迎宾七言绝句。

${buildSceneBlock(ctx)}
${buildGuestBlock(ctx)}

写作要求：
1. 诗中至少 1 处天气或季节线索、至少 2 处故宫专属意象（各出现一次）。
2. 诗中至少 3 处可辨出来访者信息（visitStatus / visitIntent / expectation / origin）。
3. 至少一句写景，至少一句写人，至少一句直抒欢迎、相逢、相迎之意。
4. 诗题必须原创：含昵称「${ctx.nickname}」，且不得与「已用诗题」相同或仅改一字；优先从标题结构参考中化出新题，勿用「迎${ctx.nickname}游故宫」等模板。
5. 四句诗每一句都必须全新创作，不得与「已用诗句」相同或高度相似；第四句须特别避开已用第四句及常见套尾。
6. 写完后逐句自检：每句是否恰好 7 个汉字；第 2、4 句是否押韵；四句是否均无重复套句。

${buildUniquenessBlock(ctx)}

请直接输出，严格按以下格式，不要 JSON，不要解释：
专属称号：（4-6字）
诗题：《……》（须含「${ctx.nickname}」，形式新颖，不可套用常见模板）
诗句：
（第一句，七个汉字，无标点）
（第二句，七个汉字，无标点）
（第三句，七个汉字，无标点）
（第四句，七个汉字，无标点）
旁白：（50字以内，适合朗读）
`
}

export function buildWelcomeRefineUserPrompt(ctx, previous, failureReasons) {
  const previousText = [
    previous.honorificTitle ? `专属称号：${previous.honorificTitle}` : '',
    previous.poemTitle ? `诗题：${previous.poemTitle}` : '',
    '诗句：',
    ...(previous.poemLines || []),
    previous.narration ? `旁白：${previous.narration}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return `
你上一次写的诗未通过质量检查，请根据反馈重写一首全新的七言绝句。

未通过原因：
${failureReasons.map((r) => `- ${r}`).join('\n')}

上一次输出：
${previousText}

${buildSceneBlock(ctx)}
${buildGuestBlock(ctx)}

${buildUniquenessBlock(ctx)}

请修正上述问题，重新创作。仍须严格按以下格式输出，不要 JSON：
专属称号：（4-6字）
诗题：《……》（须含「${ctx.nickname}」，形式新颖，不可套用常见模板）
诗句：
（四句，每句七个汉字，无标点）
旁白：（50字以内）
`
}

/**
 * 本地组装创作 brief，不再交给 LLM 做 JSON 策划。
 */
export function buildWelcomeCreativeBrief(ctx) {
  const imagery = ctx.imageryPack || {}
  const visitHint =
    ctx.visitStatus === '旧地重游'
      ? `旧友重来，须写出「再入禁城」的熟稔与重逢之喜`
      : `初来乍到，须写出「初见禁城」的耳目一新与郑重相迎`

  const intentFocus = {
    看宫阙风华: '殿宇飞檐、金瓦红墙之壮盛',
    寻旧事文脉: '六百年旧事、故物遗痕之幽思',
    陪亲友同游: '同行相伴、共赏宫苑之温情',
    圆一个念想: '夙愿得偿、心愿落地之珍重',
  }[ctx.visitIntent] || '入宫游览'

  const expectationFocus = {
    红墙与黄瓦: '红墙映日、金瓦生辉之色',
    殿宇与飞檐: '殿影横空、飞檐如翼之形',
    文物与旧事: '故物陈迹、旧事余温之韵',
    宫苑风物与四时光影: '海棠宫柳、四时风物之变',
  }[ctx.expectation] || '宫苑风物'

  const weatherScene =
    ctx.weather === '雨'
      ? '微雨润墙、檐滴轻响'
      : ctx.weather === '雪'
        ? '雪意素净、宫墙如素'
        : ctx.weather === '阴'
          ? '云影低垂、殿宇含幽'
          : ctx.weather === '风'
            ? '风过檐铃、柳影轻摇'
            : '晴光映瓦、天朗气清'

  const timeScene = {
    上午: '晨光初照、御道清朗',
    下午: '午照正盛、殿影分明',
    傍晚: '斜晖满墙、暮色渐深',
    夜晚: '灯影初上、宫门欲闭',
  }[ctx.timePeriod] || '天光正好'

  const originBit = ctx.originPoeticLabel
    ? `，${ctx.originPoeticLabel}远道而来`
    : ctx.origin
      ? `，自${ctx.origin}而来`
      : ''

  return {
    sceneAtmosphere: imagery.atmosphere,
    sceneImagery: imagery.sceneImagery,
    poemFocus: `${ctx.nickname}${originBit}，${visitHint}；一心${intentFocus}，最盼${expectationFocus}`,
    welcomeEmotion: `像东道主在${timeScene}的宫门前张开双臂，以诗相迎`,
    titleCandidates: ctx.titleCandidates || [],
    sceneSnapshot: `${ctx.season}日${ctx.weather}，${weatherScene}；${timeScene}。可写：${(imagery.sceneImagery || []).slice(0, 3).join('、')}`,
  }
}

import { FAREWELL_BANNED_PHRASES, FAREWELL_IMAGERY } from './farewellFieldLexicon'
import { BANNED_PHRASES } from './welcomeFieldLexicon'

function buildUniquenessBlock(ctx) {
  return `
本次创作编号：${ctx.sessionId}
独创要求：
1. 必须与历史归程笺在标题、句式、意象组合上完全不同，绝不可与其他访客雷同。
2. 每一行文字都不可与下列「已用句子」相同，哪怕只重复一句也视为失败。
3. 必须根据本次访客的具体回答全新创作，禁止套用模板。

近期已生成归程笺（严禁整篇重复）：
${ctx.avoidPoemsText}

已用句子（任一句都不可再次出现）：
${ctx.forbiddenLinesText}
`
}

export function buildFarewellPlanSystemPrompt() {
  return `
你是故宫出口「归程笺」的情感解构师，负责在动笔前读懂即将离宫访客的心声。
你不写正文，只输出结构化的解构 JSON。

原则：
1. 仔细拆解访客「相遇感受」与「临别心声」，读出表层话语与深层情绪（不舍、满足、感慨、期待、平静等）。
2. 结合当日天气、季节、时辰，找到与访客情绪相呼应的故宫意象。
3. 提炼本次归程笺的「回应重点」：要温柔接住什么情绪、要祝愿什么、如何自然邀请再访。
4. 每次解构必须不同，紧扣访客原话，不可空泛。
5. 明确列出需要避免的套话与已生成归程笺中的雷同表达。

故宫意象参考（择其可用，勿堆砌）：
${FAREWELL_IMAGERY.join('、')}

禁止套话：
${[...BANNED_PHRASES, ...FAREWELL_BANNED_PHRASES].join('、')}
`
}

export function buildFarewellPlanUserPrompt(ctx) {
  return `
请为即将离宫的访客制定一份「归程笺创作解构」。

场景：故宫
日期：${ctx.dateLabel}
季节：${ctx.season}（${ctx.monthLabel}）
天气：${ctx.weather}
天气细节：${ctx.weatherDetail}
时间：${ctx.timePeriod}

访客信息：
- 昵称：${ctx.nickname}
- 相遇感受：${ctx.feeling}
- 临别心声：${ctx.partingWords || '（未填写）'}

可参考的语义关键词：
- feeling：${ctx.feelingWords.join('、')}
- partingWords 原话：${ctx.partingWords || '无'}

天气意象参考：${ctx.weatherImagery.join('、')}
时间氛围参考：${ctx.timeImagery.join('、')}

${buildUniquenessBlock(ctx)}

请输出 JSON，不要加解释：
{
  "tone": "本次归程笺的情感基调，一句话",
  "emotionRead": "对访客情绪的解读（含表层与深层）",
  "mainImagery": ["意象1", "意象2", "意象3"],
  "letterFocus": "归程笺核心：最值得回应访客的那一点",
  "responseToFeeling": "如何温柔回应「${ctx.feeling}」这一感受",
  "responseToParting": "如何真挚承接访客临别心声",
  "returnInvite": "如何自然表达「有空再来，故宫随时欢迎」",
  "titleCandidates": ["含昵称的笺题候选1", "含昵称的笺题候选2"],
  "avoidPhrases": ["需要避免的套话1", "..."]
}
`
}

export function buildFarewellWriteSystemPrompt() {
  return `
你是故宫六百年的东道主，为即将离宫的访客手写一封「归程笺」——短笺、短诗皆可，现代白话，温柔真挚，文采清丽。

你的任务：
1. 根据事先给出的「创作解构」，回应访客今日与故宫的相逢与别离。
2. 先读懂访客的回答，再动笔——让每一句都像是专门写给这个人。
3. 温柔接住访客的情绪，不评判、不说教、不空洞安慰。
4. 表达美好祝愿，并在结尾自然邀请：有空再来，故宫随时欢迎他/她。
5. 语言像一封手写的短笺：有诗意、有余韵、意象生动，不煽情、不像景区文案。
6. 每次输出必须独一无二，句式、意象、切入角度均须变化。

体裁与文采要求：
- 5 至 8 行，每行一句，现代汉语，一行只写一句完整的话
- 每行独立成意，行末不加逗号、顿号或破折号
- 不可将多句用逗号连写在同一行
- 用词宜典雅清丽，短句精炼，可化用诗词意境，但须自然可读
- 可直呼访客昵称，宜自然不宜刻意
- 最后一行宜有余韵，可含再访之意

禁止出现：
${[...BANNED_PHRASES, ...FAREWELL_BANNED_PHRASES].join('、')}
以及「AI」「人工智能」「科技」等词
`
}

export function buildFarewellWriteUserPrompt(ctx, plan) {
  return `
请根据以下「创作解构」与访客信息，写一封专属归程笺。

创作解构：
- 基调：${plan.tone}
- 情绪解读：${plan.emotionRead}
- 主要意象：${(plan.mainImagery || []).join('、')}
- 笺心：${plan.letterFocus}
- 回应感受：${plan.responseToFeeling}
- 承接心声：${plan.responseToParting}
- 再访邀请：${plan.returnInvite}
- 笺题候选：${(plan.titleCandidates || []).join('；')}
- 避免：${(plan.avoidPhrases || []).join('、')}

访客信息：
- 昵称：${ctx.nickname}
- 相遇感受：${ctx.feeling}
- 临别心声：${ctx.partingWords || '（未填写）'}

环境：
- 场景：故宫
- 日期：${ctx.dateLabel}
- 季节：${ctx.season}
- 天气：${ctx.weather}（${ctx.weatherDetail}）
- 时间：${ctx.timePeriod}

${buildUniquenessBlock(ctx)}

硬性要求：
1. poemTitle 须含昵称「${ctx.nickname}」，可从笺题候选中选取或化用，格式如《归程笺·${ctx.nickname}》或《${ctx.nickname}的归程笺》。
2. 至少 2 处可辨地回应访客回答（feeling / partingWords 的信息须融入）。
3. 至少 1 处故宫意象，至少 1 处天气或季节线索。
4. 至少 1 句美好祝愿，至少 1 句邀请再访、故宫欢迎之意。
5. poemLines 为 5 至 8 行，每行一句、一行一句，行末不加逗号或破折号，不要编号。
6. 全篇须有诗意与文采，意象清丽，忌口水话与景区口号。
7. 全篇不得与「近期已生成归程笺」相同或高度相似。

请严格输出 JSON，不要加解释：
{
  "poemTitle": "",
  "poemLines": ["", "", "", "", ""]
}
`
}

export function buildFarewellRewriteUserPrompt(ctx, plan, previous, failureReasons) {
  return `
你上一次生成的归程笺未通过质量检查，请根据反馈重写一封全新的短笺。

未通过原因：
${failureReasons.map((r) => `- ${r}`).join('\n')}

上一次输出：
${JSON.stringify(previous, null, 2)}

${buildFarewellWriteUserPrompt(ctx, plan)}

请修正上述问题后，严格输出同样结构的 JSON。
`
}

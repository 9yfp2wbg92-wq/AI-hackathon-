# AI迎宾赋诗代码包

下面这套代码用于提升“欢迎诗”的质量与丰富度，适合直接喂给 Cursor 或手动拆成文件放进项目。

建议目录结构：

```ts
src/
  config/
    titlePatterns.ts
    sceneImageryLexicon.ts
    welcomePrompt.ts
  utils/
    poemQualityCheck.ts
  services/
    generateWelcomeContent.ts
```

---

## `src/config/titlePatterns.ts`

```ts
export const TITLE_PATTERNS = [
  "为{name}题{scene}{season}行",
  "{name}初谒{scene}记",
  "题{name}过{scene}",
  "与{name}同游{scene}有题",
  "{weather}{timePeriod}逢{name}于{scene}",
  "{name}{scene}雅游记",
  "记{name}今日{scene}之行",
  "{scene}为{name}作",
  "{season}{scene}题{name}",
  "陪{name}行过{scene}",
  "{name}来游{scene}记",
  "题{name}{scene}见闻",
  "{timePeriod}与{name}过{scene}",
  "为{teamName}题{scene}雅集",
  "{scene}{season}赠{name}",
];

export type TitlePatternParams = {
  name: string;
  teamName?: string;
  scene: string;
  season: string;
  weather: string;
  timePeriod: string;
};

export function fillTitlePattern(pattern: string, params: TitlePatternParams) {
  return pattern
    .replaceAll("{name}", params.name || "来客")
    .replaceAll("{teamName}", params.teamName || params.name || "来客")
    .replaceAll("{scene}", params.scene)
    .replaceAll("{season}", params.season)
    .replaceAll("{weather}", params.weather)
    .replaceAll("{timePeriod}", params.timePeriod);
}

export function buildTitleCandidates(params: TitlePatternParams, count = 5) {
  const pool = [...TITLE_PATTERNS].sort(() => Math.random() - 0.5);
  return pool.slice(0, count).map((pattern) => fillTitlePattern(pattern, params));
}
```

---

## `src/config/sceneImageryLexicon.ts`

```ts
export type SceneKey = "forbidden-city" | "science-museum" | "music-festival";

export type WeatherKey = "晴" | "雨" | "阴" | "雪" | "风";

export const WEATHER_LEXICON: Record<WeatherKey, string[]> = {
  晴: ["晴光", "日影", "天朗", "云淡", "暖照", "轻晖"],
  雨: ["微雨", "清润", "檐滴", "烟雨", "湿云", "雨丝"],
  阴: ["薄云", "轻寒", "云影", "静色", "天低", "淡霭"],
  雪: ["新雪", "玉尘", "寒光", "素影", "琼屑", "雪意"],
  风: ["清风", "晚风", "徐吹", "风过", "衣动", "风轻"],
};

export const TIME_PERIOD_LEXICON = {
  上午: ["晨光", "晓色", "清晖", "早晴"],
  下午: ["午照", "日暖", "晴昼", "光盛"],
  傍晚: ["晚照", "暮色", "斜晖", "霞影"],
  夜晚: ["夜色", "灯影", "月华", "星光"],
};

export const SCENE_LEXICON = {
  "forbidden-city": {
    label: "故宫",
    season: "春",
    atmosphere: "庄重、典雅、雍容、含蓄",
    imagery: ["红墙", "金瓦", "宫灯", "御道", "飞檐", "玉阶", "殿影", "海棠", "宫柳", "禁城"],
    welcomeTone: "像古都主人迎接远客，隆重而有分寸",
    poemTone: "古雅、典丽、有画面感，避免空泛赞美",
  },
  "science-museum": {
    label: "科技馆",
    season: "夏",
    atmosphere: "未来、好奇、明亮、探索感",
    imagery: ["穹顶", "星轨", "流光", "光幕", "粒子", "回廊", "星图", "银辉", "云幕", "微光"],
    welcomeTone: "像未来空间的智能馆主，亲切而惊艳",
    poemTone: "带一点科技意象，但保持中文诗意，不要科幻术语堆砌",
  },
  "music-festival": {
    label: "音乐节",
    season: "夏",
    atmosphere: "热烈、自由、浪漫、群体共鸣",
    imagery: ["晚风", "灯海", "鼓点", "弦声", "人潮", "旷野", "舞台", "暮色", "烟火", "星野"],
    welcomeTone: "像一场盛会主动拥抱来者，热烈但不吵闹",
    poemTone: "松弛、灵动、有节奏感，带现场氛围",
  },
} as const;

export function pickRandomWords(words: string[], count = 3) {
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function buildImageryPack(input: {
  sceneKey: SceneKey;
  weather: WeatherKey;
  timePeriod: keyof typeof TIME_PERIOD_LEXICON;
}) {
  const scene = SCENE_LEXICON[input.sceneKey];
  const weatherWords = WEATHER_LEXICON[input.weather] || WEATHER_LEXICON["晴"];
  const timeWords = TIME_PERIOD_LEXICON[input.timePeriod] || TIME_PERIOD_LEXICON["上午"];

  return {
    sceneLabel: scene.label,
    season: scene.season,
    atmosphere: scene.atmosphere,
    sceneImagery: pickRandomWords(scene.imagery, 4),
    weatherImagery: pickRandomWords(weatherWords, 2),
    timeImagery: pickRandomWords(timeWords, 2),
    welcomeTone: scene.welcomeTone,
    poemTone: scene.poemTone,
  };
}
```

---

## `src/config/welcomePrompt.ts`

```ts
type WelcomePromptInput = {
  sceneName: string;
  sceneAtmosphere: string;
  sceneImagery: string[];
  weatherType: string;
  weatherDetail: string;
  weatherImagery: string[];
  timePeriod: string;
  timeTone: string[];
  nickname: string;
  visitorType: string;
  purpose: string;
  mood: string;
  titleCandidates: string[];
};

export function buildWelcomeSystemPrompt() {
  return `
你是线下文化场景中的 AI 东道主，也是擅长即席题咏的中文诗人。
你的任务不是写景区宣传文案，而是为“此时此地来到这里的这个人”题写一首专属短诗。

写作原则：
1. 把普通游客当作被郑重欢迎的贵宾，但不要写成公文、接待稿、领导讲话稿。
2. 语言偏古风，简洁、有画面感、有分寸，避免假古风和辞藻堆砌。
3. 必须把天气、场景意象、游客来意或心情融入诗中，不能只写空泛美景。
4. 标题必须自然多样，不要总是“赠某某君”。
5. 诗适合大屏展示和拍照传播，四句即可，每句 5 到 9 个汉字。

禁止出现：
- 春风拂面
- 诗意盎然
- 美景如画
- 宾至如归
- 莅临指导
- 令人陶醉
- 尊贵来宾
- 热烈欢迎
`;
}

export function buildWelcomeUserPrompt(input: WelcomePromptInput) {
  return `
请根据以下信息，输出一组“欢迎词 + 专属称号 + 诗题 + 四句古风短诗 + 旁白”。

输入信息：
- 场景：${input.sceneName}
- 场景气质：${input.sceneAtmosphere}
- 场景意象：${input.sceneImagery.join("、")}
- 天气：${input.weatherType}
- 天气细节：${input.weatherDetail}
- 天气意象：${input.weatherImagery.join("、")}
- 时间：${input.timePeriod}
- 时间氛围：${input.timeTone.join("、")}
- 游客昵称：${input.nickname}
- 游客类型：${input.visitorType}
- 来意：${input.purpose}
- 当前心情：${input.mood}
- 可参考标题候选：${input.titleCandidates.join("；")}

硬性要求：
1. welcomeTitle 要有大屏欢迎贵宾的感觉，但不要太夸张。
2. honorificTitle 要像一个四字或六字称号，如“紫禁知音”“今日上宾”“宫阙新友”。
3. poemTitle 必须从标题候选中选一个最自然的，也可以轻微改写，但不要使用“赠${input.nickname}君”这种老套格式。
4. poemLines 必须是 4 句。
5. 诗中至少包含：
   - 1 个天气相关线索
   - 2 个场景相关意象
   - 1 个游客个人信息或情绪线索
6. 至少有一句写景，至少有一句写人，至少有一句写相逢或欢迎之意。
7. narration 是适合屏幕朗读的一小段中文，不超过 50 字。
8. 不要套话，不要重复，不要写得像模板。

请严格输出 JSON，不要加解释：
{
  "welcomeTitle": "",
  "honorificTitle": "",
  "poemTitle": "",
  "poemLines": ["", "", "", ""],
  "narration": ""
}
`;
}
```

---

## `src/utils/poemQualityCheck.ts`

```ts
type QualityCheckInput = {
  poemTitle: string;
  poemLines: string[];
  weatherKeywords: string[];
  sceneKeywords: string[];
  userKeywords: string[];
};

type QualityCheckResult = {
  passed: boolean;
  score: number;
  reasons: string[];
};

const BANNED_PHRASES = [
  "春风拂面",
  "诗意盎然",
  "美景如画",
  "宾至如归",
  "莅临指导",
  "令人陶醉",
  "热烈欢迎",
];

function countHit(text: string, keywords: string[]) {
  return keywords.filter((word) => text.includes(word)).length;
}

export function poemQualityCheck(input: QualityCheckInput): QualityCheckResult {
  const poemText = `${input.poemTitle} ${input.poemLines.join(" ")}`;
  const reasons: string[] = [];
  let score = 100;

  if (input.poemLines.length !== 4) {
    score -= 30;
    reasons.push("诗句不是四句");
  }

  const weatherHit = countHit(poemText, input.weatherKeywords);
  if (weatherHit < 1) {
    score -= 20;
    reasons.push("天气线索不足");
  }

  const sceneHit = countHit(poemText, input.sceneKeywords);
  if (sceneHit < 2) {
    score -= 20;
    reasons.push("场景意象不足");
  }

  const userHit = countHit(poemText, input.userKeywords);
  if (userHit < 1) {
    score -= 20;
    reasons.push("游客信息融入不足");
  }

  if (input.poemTitle.includes("赠") && input.poemTitle.includes("君")) {
    score -= 15;
    reasons.push("标题过于老套");
  }

  const bannedHit = BANNED_PHRASES.filter((phrase) => poemText.includes(phrase));
  if (bannedHit.length > 0) {
    score -= bannedHit.length * 8;
    reasons.push(`出现套话：${bannedHit.join("、")}`);
  }

  const tooLongLine = input.poemLines.some((line) => line.length > 12);
  if (tooLongLine) {
    score -= 10;
    reasons.push("单句过长，不适合大屏展示");
  }

  return {
    passed: score >= 70,
    score: Math.max(0, score),
    reasons,
  };
}
```

---

## `src/services/generateWelcomeContent.ts`

```ts
import { buildTitleCandidates } from "../config/titlePatterns";
import { buildImageryPack, SceneKey, WeatherKey } from "../config/sceneImageryLexicon";
import { buildWelcomeSystemPrompt, buildWelcomeUserPrompt } from "../config/welcomePrompt";
import { poemQualityCheck } from "../utils/poemQualityCheck";

type GenerateWelcomeInput = {
  sceneKey: SceneKey;
  nickname: string;
  purpose: string;
  mood: string;
  visitorType: "single" | "team";
  teamName?: string;
  weather: WeatherKey;
  weatherDetail?: string;
  timePeriod: "上午" | "下午" | "傍晚" | "夜晚";
};

type WelcomeOutput = {
  welcomeTitle: string;
  honorificTitle: string;
  poemTitle: string;
  poemLines: string[];
  narration: string;
};

function buildUserKeywords(input: GenerateWelcomeInput) {
  const keywords = [input.nickname, input.mood];

  if (input.visitorType === "team" && input.teamName) {
    keywords.push(input.teamName, "同游", "结伴", "同行");
  }

  if (input.purpose.includes("第一次")) keywords.push("初见", "初谒", "初游");
  if (input.purpose.includes("参观")) keywords.push("来访", "观阙", "入苑");
  if (input.purpose.includes("游玩")) keywords.push("漫游", "闲行", "同赏");
  if (input.purpose.includes("学习")) keywords.push("求知", "问古", "探新");
  if (input.purpose.includes("打卡")) keywords.push("留影", "驻足", "到此");
  if (input.purpose.includes("约会")) keywords.push("相伴", "并肩", "同心");

  if (input.mood.includes("期待")) keywords.push("欣然", "欲见", "满怀");
  if (input.mood.includes("开心")) keywords.push("欢然", "喜色", "意畅");
  if (input.mood.includes("疲惫")) keywords.push("暂歇", "解倦", "缓行");
  if (input.mood.includes("兴奋")) keywords.push("心动", "雀跃", "兴浓");

  return Array.from(new Set(keywords));
}

function buildFallbackContent(input: GenerateWelcomeInput): WelcomeOutput {
  const sceneMap = {
    "forbidden-city": "故宫",
    "science-museum": "科技馆",
    "music-festival": "音乐节",
  };

  const sceneLabel = sceneMap[input.sceneKey];

  return {
    welcomeTitle: `欢迎${input.nickname}来到${sceneLabel}`,
    honorificTitle: "今日贵宾",
    poemTitle: `为${input.nickname}题${sceneLabel}之行`,
    poemLines: [
      `今日相逢入${sceneLabel}`,
      "一屏为君开华光",
      "愿将此刻藏心底",
      "来日重游仍有章",
    ],
    narration: `欢迎${input.nickname}，愿这一程被郑重记住。`,
  };
}

async function callModel(systemPrompt: string, userPrompt: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  const baseURL = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("missing api key");
  }

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.95,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "model request failed");
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) throw new Error("empty model response");
  return JSON.parse(content);
}

export async function generateWelcomeContent(input: GenerateWelcomeInput): Promise<WelcomeOutput> {
  const imageryPack = buildImageryPack({
    sceneKey: input.sceneKey,
    weather: input.weather,
    timePeriod: input.timePeriod,
  });

  const titleCandidates = buildTitleCandidates({
    name: input.nickname,
    teamName: input.teamName,
    scene: imageryPack.sceneLabel,
    season: imageryPack.season,
    weather: input.weather,
    timePeriod: input.timePeriod,
  });

  const systemPrompt = buildWelcomeSystemPrompt();
  const userPrompt = buildWelcomeUserPrompt({
    sceneName: imageryPack.sceneLabel,
    sceneAtmosphere: imageryPack.atmosphere,
    sceneImagery: imageryPack.sceneImagery,
    weatherType: input.weather,
    weatherDetail: input.weatherDetail || `${input.weather}，适合游览`,
    weatherImagery: imageryPack.weatherImagery,
    timePeriod: input.timePeriod,
    timeTone: imageryPack.timeImagery,
    nickname: input.nickname,
    visitorType: input.visitorType === "team" ? "团队来访" : "单人来访",
    purpose: input.purpose,
    mood: input.mood,
    titleCandidates,
  });

  try {
    const result = await callModel(systemPrompt, userPrompt);
    const userKeywords = buildUserKeywords(input);
    const quality = poemQualityCheck({
      poemTitle: result.poemTitle,
      poemLines: result.poemLines,
      weatherKeywords: imageryPack.weatherImagery,
      sceneKeywords: imageryPack.sceneImagery,
      userKeywords,
    });

    if (!quality.passed) {
      throw new Error(`quality check failed: ${quality.reasons.join("; ")}`);
    }

    return {
      welcomeTitle: result.welcomeTitle,
      honorificTitle: result.honorificTitle,
      poemTitle: result.poemTitle,
      poemLines: result.poemLines,
      narration: result.narration,
    };
  } catch (error) {
    console.error("generateWelcomeContent fallback:", error);
    return buildFallbackContent(input);
  }
}
```

---

## 如果你们用 Express 路由

```ts
import express from "express";
import { generateWelcomeContent } from "../services/generateWelcomeContent";

const router = express.Router();

router.post("/generate-welcome", async (req, res) => {
  try {
    const result = await generateWelcomeContent({
      sceneKey: req.body.sceneKey,
      nickname: req.body.nickname,
      purpose: req.body.purpose,
      mood: req.body.mood,
      visitorType: req.body.visitorType,
      teamName: req.body.teamName,
      weather: req.body.weather || "晴",
      weatherDetail: req.body.weatherDetail,
      timePeriod: req.body.timePeriod || "上午",
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "generate welcome failed",
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
```

---

## 建议你喂给 Cursor 的额外指令

```text
请把下面这些代码按文件拆分到项目中，并接入现有欢迎诗生成逻辑。

要求：
1. 优先复用现有页面和接口。
2. 如果已有 generate-welcome 接口，请替换其中的 prompt 和生成逻辑。
3. 如果项目已有 AI 调用层，请把 buildWelcomeSystemPrompt、buildWelcomeUserPrompt、sceneImageryLexicon、titlePatterns、poemQualityCheck 接进去。
4. 生成失败时必须 fallback 到默认文案，不能让页面白屏。
5. 保持 TypeScript 类型正确，修复 import 路径。
6. 如果现有字段名不同，请自动适配，不要让我手动改很多次。
7. 最后把改动后的完整文件重新输出给我。
```


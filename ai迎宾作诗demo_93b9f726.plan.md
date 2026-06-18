---
name: AI迎宾作诗Demo
overview: 在 24 小时内用纯 HTML/Web 技术搭建《AI迎宾作诗大屏》可体验 Demo：三屏流程（待机/欢迎/欢送）全部在同一网页完成，配合 AIGC 效果图与海报，满足黑客松提交要求。
todos:
  - id: init-project
    content: "Phase 0: 初始化 Vite + React + Tailwind + Router，配置故宫配色与目录结构"
    status: pending
  - id: idle-screen
    content: "Phase 1: 实现待机屏（众生碑滚动、计数、种子诗句、导航 CTA）"
    status: pending
  - id: welcome-flow
    content: "Phase 2-3: 欢迎流程（4问状态机、仪式动画、诏书全屏、写入 localStorage）"
    status: pending
  - id: farewell-flow
    content: "Phase 4: 欢送流程（4问、送别动画、现代诗结果页）"
    status: pending
  - id: ai-integration
    content: "Phase 5: AI 接入（Mock 优先 + DeepSeek/API + fallback 降级）"
    status: pending
  - id: polish-deploy
    content: "Phase 6-7: 分享页、视觉打磨、Vercel 部署、README 作品说明"
    status: pending
  - id: poster-aigc
    content: "Phase 8: AIGC 现场效果图 + poster.html 海报排版导出（Day1 23:00）"
    status: pending
isProject: false
---

# 《AI迎宾作诗大屏》Demo 搭建框架与步骤大纲

## 一、产品边界（本次 Demo 范围）

根据你的选择，做以下收敛：

| 保留 | 砍掉/简化 |
|------|-----------|
| 待机屏（众生碑 + 计数 + 诗句滚动） | 手机扫码离宫 |
| 欢迎仪式（4 问 → 动画 → 诏书 + 古诗） | 真实双屏硬件联动 |
| 欢送仪式（4 问 → 动画 → 送别现代诗） | 复杂后端数据库 |
| 纯 HTML 网页全流程体验 | 小程序 / App |

**演示方式**：评委打开一个网页链接（或本地 HTML），通过顶部/底部导航在「待机 → 欢迎 → 欢送」间切换；欢送环节用页面内按钮进入，不再依赖扫码。

```mermaid
flowchart LR
    subgraph demo [单页Web Demo]
        Idle[待机屏]
        Welcome[欢迎流程]
        Farewell[欢送流程]
        Share[结果展示页]
    end
    Idle -->|点击开始迎宾| Welcome
    Welcome -->|生成完成| Idle
    Idle -->|点击离宫送别| Farewell
    Farewell -->|礼成| Share
    Share --> Idle
```

---

## 二、技术架构

### 推荐技术栈（24h 友好）

| 层级 | 选型 | 理由 |
|------|------|------|
| 构建 | **Vite + React**（或纯 Vite + Vanilla JS 若团队不熟 React） | Cursor 生成效率高，热更新快 |
| 路由 | **React Router** 或单 HTML 多 section | 三屏 + 分享页清晰分离 |
| 样式 | **Tailwind CSS** + 自定义 `@keyframes` | 快速实现故宫红金配色与仪式动画 |
| 状态 | **localStorage** | 众生碑诗句、访客计数，零后端 |
| AI | **Mock 优先 → DeepSeek API（OpenAI 兼容格式）** | 国内可用、接入简单、成本极低 |
| 部署 | **Vercel** 或 **Netlify** | 免费 HTTPS，海报可贴二维码 |

### AI 接入策略（你尚未定 API，建议如下）

1. **Phase 1**：用 3–5 条预设诗句 Mock，保证 UI 流程先跑通
2. **Phase 2**：接 DeepSeek（`https://api.deepseek.com/v1`）或现场提供的任意 OpenAI 兼容接口
3. **Fallback**：API 失败时自动降级到预设诗，避免评委体验中断

```
用户答题 → 组装 Prompt → fetch('/api/generate') → 返回诗题+正文 → 写入 localStorage → 更新待机屏
```

若担心前端暴露 Key，用 Vite 同仓库加一个极简 **Serverless Function**（Vercel `api/generate.js`）做代理；时间极紧时可前端直连（仅 Demo 可接受）。

### 项目目录结构（目标形态）

```
黑客松/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── public/
│   └── assets/          # 背景纹理、印章图、音效（可选）
├── src/
│   ├── main.jsx
│   ├── App.jsx          # 路由入口
│   ├── styles/
│   │   └── global.css   # 故宫配色、字体、动画
│   ├── pages/
│   │   ├── IdleScreen.jsx       # 待机：众生碑
│   │   ├── WelcomeFlow.jsx      # 欢迎：4问+动画+结果
│   │   ├── FarewellFlow.jsx     # 欢送：4问+动画+结果
│   │   └── ShareCard.jsx        # 可截图的纪念页
│   ├── components/
│   │   ├── QuestionStep.jsx     # 通用问卷步
│   │   ├── CeremonyAnimation.jsx # 仪式等待动画
│   │   ├── ImperialDecree.jsx   # 诏书全屏展示
│   │   ├── PoemDisplay.jsx      # 诗词排版
│   │   ├── SteleScroller.jsx    # 众生碑滚动
│   │   └── NavBar.jsx           # 演示用导航（待机/迎宾/欢送）
│   ├── data/
│   │   ├── welcomeQuestions.js
│   │   ├── farewellQuestions.js
│   │   └── fallbackPoems.js
│   ├── services/
│   │   ├── ai.js                # API 调用 + Mock
│   │   └── storage.js           # localStorage 读写
│   └── prompts/
│       ├── welcome.js
│       └── farewell.js
├── api/
│   └── generate.js              # Vercel Serverless（可选）
├── poster/
│   └── poster.html              # 海报排版页（导出 PNG/PDF）
└── README.md                    # 作品说明 + 运行方式
```

---

## 三、三屏功能规格

### 3.1 待机屏 `IdleScreen`

**展示内容**
- 标题：「紫禁城众生碑」
- 计数：「今日已迎接 N 位来客」（从 localStorage 读取）
- 垂直/水平滚动展示历史访客诗句（姓名可脱敏：「张*」）
- 两个 CTA：「入宫迎宾」「离宫送别」

**交互**
- 诗句每 5 秒切换，CSS 滚动动画
- 无访客时展示 5 条种子诗句（营造氛围）

### 3.2 欢迎屏 `WelcomeFlow`

**流程（5 步状态机）**

```mermaid
stateDiagram-v2
    [*] --> Q1_Name
    Q1_Name --> Q2_Origin
    Q2_Origin --> Q3_Reason
    Q3_Reason --> Q4_Expect
    Q4_Expect --> Animating
    Animating --> Decree
    Decree --> Done
    Done --> [*]
```

| 步骤 | 内容 |
|------|------|
| Q1 | 如何称呼您？（文本输入） |
| Q2 | 您从哪里来？（文本输入） |
| Q3 | 今天为何来到故宫？（5 选 1） |
| Q4 | 最期待看见什么？（5 选 1） |
| 动画 | 依次显示 3 句，各 1.5s：「正在开启宫门……」「正在通报来客……」「正在准备接驾……」 |
| 结果 | 全屏诏书 + AI 古诗《迎XX游紫禁城》 |

**诏书模板关键字段**：姓名、钦定文案（热烈欢迎…莅临紫禁城）、古诗正文

**完成后**：写入 `stele` 数组、`count++`、10 秒后自动回待机屏或手动「返回众生碑」

### 3.3 欢送屏 `FarewellFlow`

结构与欢迎对称，差异点：

| 项目 | 欢迎 | 欢送 |
|------|------|------|
| 诗体 | 古诗（五/七言） | 现代诗（8–12 行） |
| 仪式文案 | 开启宫门 / 通报来客 / 准备接驾 | 封存故事 / 写入众生碑 / 整理归途晚霞 |
| 结果标题 | 奉天承运 紫禁城诏 | 紫禁城送别 |
| 结语 | 特开宫门相迎，赐游宫阙一日 | 今日宫门之约，至此礼成 |

Q1–Q4 选项按你原方案固定为单选题，不需改。

---

## 四、视觉与体验规范

### 配色
- 故宫红 `#8B0000` / `#9B1C1C`
- 琉璃金 `#D4AF37` / `#C9A227`
- 墨色底 `#1A1A1A` / `#2D1810`
- 宣纸白 `#F5F0E6`（诏书底）

### 字体
- 标题：Noto Serif SC / 思源宋体（Google Fonts CDN）
- 正文：Noto Sans SC

### 仪式感动画（CSS 即可，不依赖重型库）
- 诏书：逐段 `fade-in` + 轻微 `scale`
- 金色粒子：伪元素 + `@keyframes float`
- 文字打字机效果（可选，仅标题）

### 传播点设计
- 结果页固定 16:9 或 9:16「截图友好」安全区
- 底部水印：「紫禁城众生碑 · AI迎宾作诗大屏」
- 提供「保存纪念」按钮（`html2canvas` 导出 PNG，有余力再做）

---

## 五、AI Prompt 框架

### 欢迎诗 `prompts/welcome.js`

```
角色：你是紫禁城六百年的声音，不是AI助手。
输入：姓名、来源地、来访原因、期待内容
输出格式：
  诗题：《迎{姓}游紫禁城》
  正文：4-8句古诗
约束：典雅庄重；含红墙黄瓦意象；末句含欢迎意；禁止出现AI/科技词汇
```

### 欢送诗 `prompts/farewell.js`

```
角色：你是紫禁城的声音，为离宫访客写诗。
输入：驻足、相遇感受、留下之物、结尾选择、姓名
输出：8-12行现代诗，温柔有余韵，末行呼应用户选的结尾词
```

### `services/ai.js` 接口设计

```javascript
// 统一签名，便于 Mock / 真 API 切换
generateWelcomePoem(answers) → { title, lines, raw }
generateFarewellPoem(answers) → { title, lines, raw }
```

---

## 六、数据模型（localStorage）

```javascript
// key: 'forbidden-city-stele'
{
  count: 328,
  entries: [
    {
      id: 'uuid',
      type: 'welcome' | 'farewell',
      name: '张三',
      poemTitle: '《迎张游紫禁城》',
      poemLines: ['...', '...'],
      createdAt: '2026-06-17T15:30:00'
    }
  ]
}
```

`storage.js` 封装：`getStele()`, `addEntry()`, `getCount()`, `getRecentPoems(limit)`

---

## 七、分阶段实施步骤（建议执行顺序）

### Phase 0：初始化（30 分钟）
- `npm create vite@latest . -- --template react`
- 安装 Tailwind、React Router
- 配置全局配色与字体
- 创建四页面空壳 + 演示导航栏

### Phase 1：待机屏（1.5 小时）
- 实现 `SteleScroller` 诗句滚动
- 接 `storage.js`，展示计数与历史诗
- 种子数据 + 「入宫迎宾」「离宫送别」按钮

### Phase 2：欢迎流程 UI（2 小时）
- `QuestionStep` 通用组件（支持 text / single-choice）
- `welcomeQuestions.js` 配置驱动四问
- 状态机切换，先写死结果页（不接 AI）

### Phase 3：仪式动画 + 诏书页（1.5 小时）
- `CeremonyAnimation` 三句递进
- `ImperialDecree` 全屏布局（姓名、钦文、诗）
- 完成后写入 localStorage 并跳回待机

### Phase 4：欢送流程（1.5 小时）
- 复制欢迎架构，替换问卷与结果模板
- 现代诗排版样式区分于古诗

### Phase 5：AI 接入（2 小时）
- 先 Mock，再接 API
- 加 loading 态（「正在研墨」「正在落笔」）
- 错误降级到 `fallbackPoems.js`

### Phase 6：分享页 + 打磨（1.5 小时）
- `ShareCard` 纪念布局
- 动画、字体、间距抛光
- 可选：`html2canvas` 导出

### Phase 7：部署 + 文档（1 小时）
- 部署 Vercel，获得公网链接
- `README.md`：作品说明（场景、流程、AI 作用、技术栈）
- 自测全流程 3 遍

### Phase 8：海报（与 Phase 5–7 并行，Day1 23:00 前）
- AIGC 生成 3–5 张现场效果图（故宫入口大屏、围观、诏书特写）
- `poster/poster.html` 排版：主视觉 + 项目名 + 三步骤 + Demo 二维码
- 浏览器导出 PNG/PDF 提交

---

## 八、24 小时时间表

| 时段 | 里程碑 | 验收标准 |
|------|--------|----------|
| Day1 14:00–16:00 | Phase 0–1 | 待机屏可滚动诗句 |
| Day1 16:00–18:00 | Phase 2–3 + Mentor | 欢迎全流程 UI 跑通（假诗） |
| Day1 18:00–21:00 | Phase 4–5 | 欢送 + AI 或 Mock |
| Day1 21:00–23:00 | Phase 8 | 海报 + 效果图提交 |
| Day1 23:00–01:00 | Phase 6–7 | 上线链接可访问 |
| Day2 上午 | 抛光 | 动画、字体、彩排 Pitch |
| Day2 14:00 | 游园会 | 笔记本全屏展示 Demo |
| Day2 16:00 | 评委体验 | 3 分钟完整演示 |

---

## 九、评委体验脚本（3 分钟）

1. **30s** 待机屏：「这是故宫入口大屏，众生碑已记录 328 位来客」
2. **90s** 欢迎：填名、答 4 问 → 仪式动画 → 诏书 + AI 古诗
3. **30s** 回待机：「新诗已上榜」
4. **60s** 欢送：答 4 问 → 送别诗 → 礼成
5. **10s** 收尾：「AI 不是写诗工具，是紫禁城的声音」

---

## 十、风险与砍刀清单

| 若超时 | 优先保留 | 可砍 |
|--------|----------|------|
| 核心 | 待机 + 欢迎完整流程 + 诏书展示 | 欢送减为 2 问 |
| AI | Mock 诗 + 手动切换一条真 AI | 分享页导出 |
| 视觉 | 红金配色 + 诏书排版 | 粒子动画、音效 |
| 部署 | 本地 `npm run dev` 演示 | 自定义域名 |

---

## 十一、提交物对照

| 比赛要求 | 对应产出 |
|----------|----------|
| 软件 Demo | Vercel 链接 或 本地运行说明 |
| AIGC 效果图 3–5 张 | 海报素材 + 作品说明插图 |
| 作品说明 | `README.md` 1 页 |
| 海报（Day1 23:00） | `poster/poster.html` 导出 |

---

## 十二、确认后的第一步

计划确认后，在 Cursor 中按 Phase 0 直接执行：

1. 初始化 Vite + React + Tailwind 项目到 [`/Users/iris/Downloads/黑客松`](/Users/iris/Downloads/黑客松)
2. 搭建路由与三屏空壳
3. 实现待机屏种子数据与滚动效果
4. 并行输出 `welcomeQuestions.js` 与 `farewellQuestions.js` 配置

整个 Demo 可在 **单仓库、零数据库、纯 HTML 部署** 前提下，完整覆盖评审四维度：现场感（效果图+诏书仪式）、互动性（8 问选择）、AI 作用（个性化诗）、传播性（众生碑+纪念页）。

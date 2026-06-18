import { chatCompletion } from './chatCompletion.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { prompt, type, systemPrompt, jsonMode, provider } = req.body

  const isPoemType = type === 'welcome' || type === 'farewell'
  const poemProvider = provider || (isPoemType ? 'deepseek' : undefined)

  const defaultSystemPrompt =
    type === 'welcome'
      ? '你是故宫线下迎宾诗会的东道主诗人，擅长结合天气、季节与访客信息创作古典七言绝句。'
      : type === 'farewell'
        ? '你是故宫出口归程笺的执笔人，擅长根据访客回答解构情绪，以现代短笺/短诗温柔真挚地送别，并邀请再访。'
        : '你是紫禁城六百年的声音，擅长创作温柔的中文诗。'

  const useJsonMode = Boolean(jsonMode)
  const poemTemperature = isPoemType ? (useJsonMode ? 1.0 : 1.15) : 0.8
  const poemMaxTokens = isPoemType ? (type === 'farewell' ? 1200 : useJsonMode ? 900 : 1200) : 600

  try {
    const { content, provider: usedProvider } = await chatCompletion({
      messages: [
        { role: 'system', content: systemPrompt || defaultSystemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: isPoemType ? poemTemperature : 0.8,
      maxTokens: isPoemType ? poemMaxTokens : 600,
      jsonMode: useJsonMode,
      provider: poemProvider,
    })

    return res.status(200).json({ content, provider: usedProvider })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    const status = message.includes('not configured') ? 503 : 500
    return res.status(status).json({ error: message })
  }
}

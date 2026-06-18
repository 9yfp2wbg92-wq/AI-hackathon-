import { getProviderChain } from './providerConfig.js'

/**
 * @param {import('./providerConfig.js').ResolvedProvider} provider
 * @param {{ messages: Array<{ role: string, content: string }>, temperature: number, maxTokens: number, jsonMode: boolean }} options
 */
async function callProvider(provider, { messages, temperature, maxTokens, jsonMode }) {
  const response = await fetch(`${provider.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({
      model: provider.model,
      messages,
      temperature,
      max_tokens: maxTokens,
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`[${provider.name}] ${response.status}: ${err}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content || ''
  if (!content) {
    throw new Error(`[${provider.name}] empty response`)
  }

  return content
}

/**
 * @param {{ messages: Array<{ role: string, content: string }>, temperature?: number, maxTokens?: number, jsonMode?: boolean }} options
 * @returns {Promise<{ content: string, provider: string }>}
 */
export async function chatCompletion({
  messages,
  temperature = 0.8,
  maxTokens = 600,
  jsonMode = false,
  provider,
}) {
  let providers = getProviderChain()

  if (provider) {
    const resolved = resolveProvider(provider)
    if (!resolved) {
      throw new Error(`Provider "${provider}" is not configured`)
    }
    providers = [resolved]
  }

  if (providers.length === 0) {
    throw new Error('No API key configured for any provider')
  }

  /** @type {Error | null} */
  let lastError = null

  for (const provider of providers) {
    try {
      const content = await callProvider(provider, {
        messages,
        temperature,
        maxTokens,
        jsonMode,
      })
      return { content, provider: provider.name }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      console.error(`Provider ${provider.name} failed:`, lastError.message)
    }
  }

  throw lastError || new Error('All providers failed')
}

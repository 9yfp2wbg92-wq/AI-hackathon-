/** @typedef {'deepseek' | 'openai'} ProviderName */

/** @typedef {{ name: ProviderName, apiKey: string, baseUrl: string, model: string }} ResolvedProvider */

export const PROVIDERS = {
  deepseek: {
    name: 'deepseek',
    apiKeyEnv: 'DEEPSEEK_API_KEY',
    baseUrlEnv: 'DEEPSEEK_API_BASE_URL',
    modelEnv: 'DEEPSEEK_MODEL',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
  },
  openai: {
    name: 'openai',
    apiKeyEnv: 'OPENAI_API_KEY',
    baseUrlEnv: 'OPENAI_API_BASE_URL',
    modelEnv: 'OPENAI_MODEL',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
  },
}

/** @returns {ProviderName} */
export function getPrimaryProviderName() {
  const raw =
    process.env.AI_PROVIDER ||
    process.env.AI_PROVIDER_PRIMARY ||
    'deepseek'
  return raw.toLowerCase()
}

/** @returns {ProviderName} */
export function getFallbackProviderName() {
  const primary = getPrimaryProviderName()
  const explicit = process.env.AI_PROVIDER_FALLBACK?.toLowerCase()

  if (explicit && explicit !== primary) {
    return /** @type {ProviderName} */ (explicit)
  }

  return primary === 'deepseek' ? 'openai' : 'deepseek'
}

/** @param {string} name @returns {ResolvedProvider | null} */
export function resolveProvider(name) {
  const config = PROVIDERS[/** @type {ProviderName} */ (name)]
  if (!config) return null

  const apiKey = process.env[config.apiKeyEnv]
  if (!apiKey) return null

  return {
    name: config.name,
    apiKey,
    baseUrl:
      process.env[config.baseUrlEnv] ||
      process.env.API_BASE_URL ||
      config.defaultBaseUrl,
    model: process.env[config.modelEnv] || config.defaultModel,
  }
}

/** @returns {ResolvedProvider[]} */
export function getProviderChain() {
  const names = [getPrimaryProviderName(), getFallbackProviderName()]
  const seen = new Set()
  /** @type {ResolvedProvider[]} */
  const chain = []

  for (const name of names) {
    if (seen.has(name)) continue
    seen.add(name)

    const provider = resolveProvider(name)
    if (provider) chain.push(provider)
  }

  return chain
}

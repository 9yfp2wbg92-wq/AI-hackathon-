import {
  answersToWelcomeInput,
  buildFallbackContent,
  generateWelcomeContent,
} from './generateWelcomeContent'
import {
  answersToFarewellInput,
  buildFarewellFallbackContent,
  generateFarewellContent,
} from './generateFarewellContent'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function personalizeWelcomeFallback(answers) {
  const input = answersToWelcomeInput(answers)
  const result = buildFallbackContent(input)
  return {
    welcomeTitle: result.welcomeTitle,
    honorificTitle: result.honorificTitle,
    title: result.poemTitle,
    lines: result.poemLines,
    narration: result.narration,
  }
}

function personalizeFarewellFallback(answers) {
  const input = answersToFarewellInput(answers)
  const result = buildFarewellFallbackContent(input)
  return {
    title: result.poemTitle,
    lines: result.poemLines,
  }
}

export async function generateWelcomePoem(answers) {
  if (USE_MOCK) {
    await delay(1500)
    return personalizeWelcomeFallback(answers)
  }

  try {
    const input = answersToWelcomeInput(answers)
    const result = await generateWelcomeContent(input)
    if (!result.poemLines?.length) throw new Error('Empty response')

    return {
      welcomeTitle: result.welcomeTitle,
      honorificTitle: result.honorificTitle,
      title: result.poemTitle,
      lines: result.poemLines,
      narration: result.narration,
    }
  } catch {
    return personalizeWelcomeFallback(answers)
  }
}

export async function generateFarewellPoem(answers) {
  if (USE_MOCK) {
    await delay(1500)
    return personalizeFarewellFallback(answers)
  }

  try {
    const input = answersToFarewellInput(answers)
    const result = await generateFarewellContent(input)
    if (!result.poemLines?.length) throw new Error('Empty response')

    return {
      title: result.poemTitle,
      lines: result.poemLines,
    }
  } catch {
    return personalizeFarewellFallback(answers)
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

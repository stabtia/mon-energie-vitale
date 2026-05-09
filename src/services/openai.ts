import OpenAI from 'openai'
import { ContentType, ContentFormat, GeneratedContent } from '@/types'
import {
  SYSTEM_PROMPT,
  buildContentPrompt,
  COACH_SYSTEM_PROMPT,
  HASHTAG_PROMPT,
  HOOK_PROMPT,
  REEL_SCRIPT_PROMPT,
} from '@/utils/prompts'

let client: OpenAI | null = null

export const initOpenAI = (apiKey: string) => {
  client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true })
}

export const getClient = (): OpenAI => {
  if (!client) throw new Error('OpenAI client not initialized. Please provide an API key.')
  return client
}

export const generateDailyContent = async (
  type: ContentType,
  format: ContentFormat
): Promise<Partial<GeneratedContent>> => {
  const openai = getClient()
  const prompt = buildContentPrompt(type, format)

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.85,
    max_tokens: 1500,
    response_format: { type: 'json_object' },
  })

  const raw = response.choices[0]?.message?.content ?? '{}'
  return JSON.parse(raw)
}

export const chatWithCoach = async (
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> => {
  const openai = getClient()

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: COACH_SYSTEM_PROMPT },
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: message },
  ]

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    temperature: 0.75,
    max_tokens: 800,
  })

  return response.choices[0]?.message?.content ?? 'Je suis désolé, je n\'ai pas pu générer une réponse.'
}

export const generateHashtags = async (niche: string, contentType: string): Promise<string[]> => {
  const openai = getClient()

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: HASHTAG_PROMPT(niche, contentType) },
    ],
    temperature: 0.7,
    max_tokens: 600,
  })

  const raw = response.choices[0]?.message?.content ?? '[]'
  try {
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export const generateHooks = async (topic: string): Promise<string[]> => {
  const openai = getClient()

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: HOOK_PROMPT(topic) },
    ],
    temperature: 0.9,
    max_tokens: 500,
  })

  const raw = response.choices[0]?.message?.content ?? '[]'
  try {
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export const generateReelScript = async (topic: string, duration: number): Promise<Record<string, unknown>> => {
  const openai = getClient()

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: REEL_SCRIPT_PROMPT(topic, duration) },
    ],
    temperature: 0.8,
    max_tokens: 1200,
    response_format: { type: 'json_object' },
  })

  const raw = response.choices[0]?.message?.content ?? '{}'
  return JSON.parse(raw)
}

export const rewritePost = async (originalText: string): Promise<string> => {
  const openai = getClient()

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Réécris ce post Instagram de manière plus virale, engageante et optimisée pour le compte bien-être/naturopathie.
Conserve le message principal mais améliore le hook, la structure et le CTA.
Post original : "${originalText}"
Réponds uniquement avec le nouveau post réécrit.`,
      },
    ],
    temperature: 0.85,
    max_tokens: 600,
  })

  return response.choices[0]?.message?.content ?? originalText
}

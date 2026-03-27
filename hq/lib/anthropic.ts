/**
 * Anthropic-compatible wrapper using OpenAI SDK.
 * Drop-in replacement — all routes work without any changes.
 * Model mapping: claude-sonnet → gpt-4o-mini, claude-haiku → gpt-4o-mini
 */
import OpenAI from 'openai'
import { getConfig } from './config'

function makeClient(apiKey: string) {
  const openai = new OpenAI({ apiKey })

  return {
    messages: {
      async create(params: {
        model: string
        max_tokens: number
        messages: { role: string; content: string }[]
        system?: string
      }) {
        const messages: OpenAI.Chat.ChatCompletionMessageParam[] = []

        if (params.system) {
          messages.push({ role: 'system', content: params.system })
        }

        for (const m of params.messages) {
          messages.push({ role: m.role as 'user' | 'assistant', content: m.content })
        }

        const res = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          max_tokens: params.max_tokens,
          messages,
        })

        const text = res.choices[0]?.message?.content || ''
        return {
          content: [{ type: 'text', text }],
        }
      },
    },
  }
}

export async function getAnthropicClient() {
  const cfg = await getConfig()
  const apiKey = cfg.OPENAI_API_KEY || process.env.OPENAI_API_KEY || ''
  return makeClient(apiKey)
}

import type { OpenAILine, OpenAIMessage } from '@/types/openai'
import type { Conversation, Message, ContentBlock, ToolCall, TokenUsage, ConversationMetadata } from '@/types'
import { tryParseJSON, generateId } from './utils'

function parseOpenAIMessage(msg: OpenAIMessage, timestamp: string): { message: Message; toolCalls: ToolCall[] } {
  const contentBlocks: ContentBlock[] = []
  const toolCalls: ToolCall[] = []
  const msgId = generateId()

  if (msg.content) {
    contentBlocks.push({ type: 'text', text: msg.content })
  }

  if (msg.tool_calls) {
    for (const tc of msg.tool_calls) {
      let parsedArgs: Record<string, unknown> = {}
      try { parsedArgs = JSON.parse(tc.function.arguments) } catch { /* keep empty */ }

      contentBlocks.push({
        type: 'tool_use',
        toolName: tc.function.name,
        toolInput: parsedArgs,
        toolUseId: tc.id,
      })
      toolCalls.push({
        id: tc.id,
        messageId: msgId,
        name: tc.function.name,
        input: parsedArgs,
        timestamp,
      })
    }
  }

  if (msg.role === 'tool' && msg.tool_call_id) {
    contentBlocks.push({
      type: 'tool_result',
      text: msg.content || '',
      toolUseId: msg.tool_call_id,
      isError: false,
    })
  }

  if (contentBlocks.length === 0) {
    contentBlocks.push({ type: 'text', text: '' })
  }

  return {
    message: {
      id: msgId,
      role: (msg.role === 'tool' ? 'system' : msg.role) as 'user' | 'assistant' | 'system',
      content: contentBlocks,
      timestamp,
    },
    toolCalls,
  }
}

export function parseOpenAILines(lines: string[]): { conversation: Conversation; skippedLines: number; errors: string[] } {
  const messages: Message[] = []
  const toolCalls: ToolCall[] = []
  const tokenUsage: TokenUsage = { totalInput: 0, totalOutput: 0, totalCacheRead: 0, totalCacheCreation: 0 }
  const models = new Set<string>()
  let skippedLines = 0
  const errors: string[] = []

  for (const line of lines) {
    if (!line.trim()) continue

    const parsed = tryParseJSON(line) as OpenAILine | null
    if (!parsed) {
      skippedLines++
      continue
    }

    if (parsed.messages && Array.isArray(parsed.messages)) {
      for (const msg of parsed.messages) {
        const { message, toolCalls: tcs } = parseOpenAIMessage(msg, '')
        messages.push(message)
        toolCalls.push(...tcs)
      }
    }

    if (parsed.role && !parsed.messages) {
      const { message, toolCalls: tcs } = parseOpenAIMessage(
        { role: parsed.role, content: parsed.content || null } as OpenAIMessage,
        ''
      )
      if (parsed.model) {
        models.add(parsed.model)
        message.model = parsed.model
      }
      if (parsed.usage) {
        message.usage = {
          input_tokens: parsed.usage.prompt_tokens || 0,
          output_tokens: parsed.usage.completion_tokens || 0,
        }
        tokenUsage.totalInput += parsed.usage.prompt_tokens || 0
        tokenUsage.totalOutput += parsed.usage.completion_tokens || 0
      }
      messages.push(message)
      toolCalls.push(...tcs)
    }
  }

  for (const msg of messages) {
    for (const block of msg.content) {
      if (block.type === 'tool_result' && block.toolUseId) {
        const matching = toolCalls.find(tc => tc.id === block.toolUseId)
        if (matching) {
          matching.result = { success: true, content: block.text || '' }
        }
      }
    }
  }

  const metadata: ConversationMetadata = {
    timeRange: ['', ''],
    models: Array.from(models),
  }

  return {
    conversation: {
      format: 'openai',
      sessionId: generateId(),
      messages,
      toolCalls,
      tokenUsage,
      metadata,
    },
    skippedLines,
    errors,
  }
}

import type { ClaudeCodeLine, ClaudeCodeContentBlock } from '@/types/claude-code'
import type { Conversation, Message, ContentBlock, ToolCall, TokenUsage, ConversationMetadata } from '@/types'
import { tryParseJSON, generateId } from './utils'

export function parseClaudeCodeLines(lines: string[]): { conversation: Conversation; skippedLines: number; errors: string[] } {
  const messages: Message[] = []
  const toolCalls: ToolCall[] = []
  const tokenUsage: TokenUsage = { totalInput: 0, totalOutput: 0, totalCacheRead: 0, totalCacheCreation: 0 }
  const models = new Set<string>()
  let sessionId = ''
  let version = ''
  let skippedLines = 0
  const errors: string[] = []
  const timestamps: string[] = []

  for (const line of lines) {
    if (!line.trim()) continue

    const parsed = tryParseJSON(line) as ClaudeCodeLine | null
    if (!parsed) {
      skippedLines++
      continue
    }

    if (parsed.type === 'file-history-snapshot') continue
    if (!parsed.message) continue

    if (parsed.sessionId && !sessionId) sessionId = parsed.sessionId
    if ((parsed as unknown as Record<string, unknown>).version && !version) version = String((parsed as unknown as Record<string, unknown>).version)
    if (parsed.timestamp) timestamps.push(parsed.timestamp)

    const model = parsed.message.model
    if (model) models.add(model)

    const role = parsed.message.role as 'user' | 'assistant' | 'system'
    const content = parsed.message.content
    const usage = parsed.message.usage
    const msgId = parsed.uuid || generateId()

    const contentBlocks: ContentBlock[] = []
    if (typeof content === 'string') {
      contentBlocks.push({ type: 'text', text: content })
    } else if (Array.isArray(content)) {
      for (const block of content as ClaudeCodeContentBlock[]) {
        if (block.type === 'text') {
          contentBlocks.push({ type: 'text', text: block.text || '' })
        } else if (block.type === 'thinking') {
          contentBlocks.push({ type: 'thinking', text: block.thinking || '' })
        } else if (block.type === 'tool_use') {
          contentBlocks.push({
            type: 'tool_use',
            toolName: block.name,
            toolInput: block.input,
            toolUseId: block.id,
          })
          toolCalls.push({
            id: block.id || generateId(),
            messageId: msgId,
            name: block.name || 'unknown',
            input: block.input || {},
            timestamp: parsed.timestamp || '',
          })
        } else if (block.type === 'tool_result') {
          contentBlocks.push({
            type: 'tool_result',
            text: typeof block.content === 'string' ? block.content : JSON.stringify(block.content),
            toolUseId: block.tool_use_id,
            isError: block.is_error,
          })
          const matchingCall = toolCalls.find(tc => tc.id === block.tool_use_id)
          if (matchingCall) {
            matchingCall.result = {
              success: !block.is_error,
              content: typeof block.content === 'string' ? block.content : JSON.stringify(block.content),
            }
          }
        }
      }
    }

    if (contentBlocks.length === 0) continue

    if (usage) {
      tokenUsage.totalInput += usage.input_tokens || 0
      tokenUsage.totalOutput += usage.output_tokens || 0
      tokenUsage.totalCacheRead += usage.cache_read_input_tokens || 0
      tokenUsage.totalCacheCreation += usage.cache_creation_input_tokens || 0
    }

    messages.push({
      id: msgId,
      role,
      content: contentBlocks,
      timestamp: parsed.timestamp || '',
      model,
      usage: usage ? {
        input_tokens: usage.input_tokens || 0,
        output_tokens: usage.output_tokens || 0,
        cache_read: usage.cache_read_input_tokens,
        cache_creation: usage.cache_creation_input_tokens,
      } : undefined,
      isMeta: parsed.isMeta,
      parentId: parsed.parentUuid || undefined,
    })
  }

  // Deduplicate: Claude Code emits incremental updates for same assistant message
  const seen = new Map<string, Message>()
  for (const msg of messages) {
    seen.set(msg.id, msg)
  }
  const dedupedMessages = Array.from(seen.values())

  dedupedMessages.sort((a, b) => {
    if (a.timestamp && b.timestamp) return a.timestamp.localeCompare(b.timestamp)
    return 0
  })

  const sortedTimestamps = timestamps.sort()
  const metadata: ConversationMetadata = {
    timeRange: sortedTimestamps.length >= 2
      ? [sortedTimestamps[0], sortedTimestamps[sortedTimestamps.length - 1]]
      : [sortedTimestamps[0] || '', sortedTimestamps[0] || ''],
    models: Array.from(models),
    version,
  }

  return {
    conversation: {
      format: 'claude-code',
      sessionId,
      messages: dedupedMessages,
      toolCalls,
      tokenUsage,
      metadata,
    },
    skippedLines,
    errors,
  }
}

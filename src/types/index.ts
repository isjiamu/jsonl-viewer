export type ContentBlockType = 'text' | 'code' | 'thinking' | 'tool_use' | 'tool_result'

export interface ContentBlock {
  type: ContentBlockType
  text?: string
  language?: string
  toolName?: string
  toolInput?: Record<string, unknown>
  toolUseId?: string
  isError?: boolean
}

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: ContentBlock[]
  timestamp: string
  model?: string
  usage?: TokenUsagePerMessage
  isMeta?: boolean
  parentId?: string
}

export interface TokenUsagePerMessage {
  input_tokens: number
  output_tokens: number
  cache_read?: number
  cache_creation?: number
}

export interface ToolCall {
  id: string
  messageId: string
  name: string
  input: Record<string, unknown>
  result?: { success: boolean; content: string }
  timestamp: string
}

export interface TokenUsage {
  totalInput: number
  totalOutput: number
  totalCacheRead: number
  totalCacheCreation: number
}

export interface ConversationMetadata {
  timeRange: [string, string]
  models: string[]
  version?: string
}

export interface Conversation {
  format: 'claude-code' | 'openai'
  sessionId: string
  messages: Message[]
  toolCalls: ToolCall[]
  tokenUsage: TokenUsage
  metadata: ConversationMetadata
}

export interface ParseProgress {
  bytesRead: number
  totalBytes: number
  linesProcessed: number
  skippedLines: number
}

export interface ParseResult {
  conversation: Conversation
  skippedLines: number
  errors: string[]
}

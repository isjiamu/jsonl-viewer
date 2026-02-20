export interface ClaudeCodeLine {
  type: 'user' | 'assistant' | 'file-history-snapshot'
  uuid?: string
  parentUuid?: string | null
  sessionId?: string
  timestamp?: string
  isMeta?: boolean
  isSidechain?: boolean
  message?: {
    role: string
    content: string | ClaudeCodeContentBlock[]
    model?: string
    id?: string
    usage?: {
      input_tokens?: number
      output_tokens?: number
      cache_read_input_tokens?: number
      cache_creation_input_tokens?: number
    }
  }
}

export interface ClaudeCodeContentBlock {
  type: 'text' | 'thinking' | 'tool_use' | 'tool_result'
  text?: string
  thinking?: string
  id?: string
  name?: string
  input?: Record<string, unknown>
  content?: string | unknown
  tool_use_id?: string
  is_error?: boolean
}

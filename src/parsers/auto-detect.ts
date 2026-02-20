import { tryParseJSON } from './utils'

export type DetectedFormat = 'claude-code' | 'openai' | 'unknown'

const CLAUDE_CODE_TYPES = new Set([
  'file-history-snapshot',
  'summary',
  'user',
  'assistant',
  'system',
])

export function detectFormat(firstLines: string[]): DetectedFormat {
  for (const line of firstLines) {
    if (!line.trim()) continue
    const parsed = tryParseJSON(line) as Record<string, unknown> | null
    if (!parsed) continue

    // Claude Code: has type + uuid/parentUuid/sessionId, or a known Claude Code type
    if (parsed.type && (parsed.uuid || parsed.parentUuid || parsed.sessionId)) {
      return 'claude-code'
    }
    if (typeof parsed.type === 'string' && CLAUDE_CODE_TYPES.has(parsed.type)) {
      return 'claude-code'
    }
    // Claude Code: has message.role structure with type field
    if (parsed.type && parsed.message && typeof (parsed.message as Record<string, unknown>).role === 'string') {
      return 'claude-code'
    }

    // OpenAI
    if (parsed.messages && Array.isArray(parsed.messages)) {
      return 'openai'
    }
    if (parsed.role && typeof parsed.role === 'string') {
      return 'openai'
    }
  }

  return 'unknown'
}

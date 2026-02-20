import { detectFormat } from './auto-detect'
import { parseClaudeCodeLines } from './claude-code-parser'
import { parseOpenAILines } from './openai-parser'
import type { ParseResult } from '@/types'

export { detectFormat } from './auto-detect'
export { parseClaudeCodeLines } from './claude-code-parser'
export { parseOpenAILines } from './openai-parser'

export function parseJSONL(text: string): ParseResult & { formatDetected: string } {
  const lines = text.split('\n').filter(l => l.trim())
  const format = detectFormat(lines.slice(0, 30))

  if (format === 'claude-code') {
    const result = parseClaudeCodeLines(lines)
    return { ...result, formatDetected: 'claude-code' }
  }

  if (format === 'openai') {
    const result = parseOpenAILines(lines)
    return { ...result, formatDetected: 'openai' }
  }

  // Unknown format: try Claude Code parser as fallback (handles files
  // that start with many file-history-snapshot lines before actual messages)
  const ccResult = parseClaudeCodeLines(lines)
  if (ccResult.conversation.messages.length > 0) {
    return { ...ccResult, formatDetected: 'claude-code' }
  }

  return {
    conversation: {
      format: 'openai',
      sessionId: '',
      messages: [],
      toolCalls: [],
      tokenUsage: { totalInput: 0, totalOutput: 0, totalCacheRead: 0, totalCacheCreation: 0 },
      metadata: { timeRange: ['', ''], models: [] },
    },
    skippedLines: lines.length,
    errors: ['无法识别的 JSONL 格式，前 3 行内容:', ...lines.slice(0, 3)],
    formatDetected: 'unknown',
  }
}

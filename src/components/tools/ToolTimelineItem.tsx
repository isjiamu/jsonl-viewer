import { format } from 'date-fns'
import { CheckCircle, XCircle } from 'lucide-react'
import type { ToolCall } from '@/types'
import CollapsibleSection from '@/components/conversation/CollapsibleSection'

interface Props {
  toolCall: ToolCall
  onJumpToMessage: (messageId: string) => void
}

export default function ToolTimelineItem({ toolCall, onJumpToMessage }: Props) {
  const time = toolCall.timestamp
    ? format(new Date(toolCall.timestamp), 'HH:mm:ss')
    : ''

  const success = toolCall.result?.success !== false

  const inputSummary = Object.entries(toolCall.input).slice(0, 2)
    .map(([k, v]) => `${k}: ${typeof v === 'string' ? v.slice(0, 60) : JSON.stringify(v).slice(0, 60)}`)
    .join(', ')

  return (
    <div className="relative pl-8 pb-6 border-l-2 border-gray-200 last:border-transparent">
      <div className={`absolute -left-2 w-4 h-4 rounded-full border-2 border-white ${
        toolCall.result ? (success ? 'bg-green-500' : 'bg-red-500') : 'bg-gray-400'
      }`} />

      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
              {toolCall.name}
            </span>
            {toolCall.result && (
              success
                ? <CheckCircle className="w-4 h-4 text-green-500" />
                : <XCircle className="w-4 h-4 text-red-500" />
            )}
          </div>
          <div className="flex items-center gap-3">
            {time && <span className="text-xs text-gray-400">{time}</span>}
            <button
              onClick={() => onJumpToMessage(toolCall.messageId)}
              className="text-xs text-blue-500 hover:underline"
            >
              跳转到对话
            </button>
          </div>
        </div>

        {inputSummary && (
          <div className="text-xs text-gray-500 mb-2 truncate">{inputSummary}</div>
        )}

        <CollapsibleSection title="输入参数">
          <pre className="text-xs bg-gray-50 rounded p-2 overflow-x-auto max-h-48 overflow-y-auto">
            {JSON.stringify(toolCall.input, null, 2)}
          </pre>
        </CollapsibleSection>

        {toolCall.result && (
          <CollapsibleSection title={`结果 (${success ? '成功' : '失败'})`} className="mt-2">
            <pre className={`text-xs rounded p-2 overflow-x-auto max-h-48 overflow-y-auto ${
              success ? 'bg-green-50' : 'bg-red-50'
            }`}>
              {toolCall.result.content}
            </pre>
          </CollapsibleSection>
        )}
      </div>
    </div>
  )
}

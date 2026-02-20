import { useMemo } from 'react'
import { useAppStore } from '@/store'
import ToolTimelineItem from './ToolTimelineItem'

export default function ToolTraceView() {
  const { conversation, toolFilter, toolStatusFilter, setToolFilter, setToolStatusFilter, setActiveTab } = useAppStore()

  const toolNames = useMemo(() => {
    if (!conversation) return []
    const names = new Set(conversation.toolCalls.map(tc => tc.name))
    return Array.from(names).sort()
  }, [conversation])

  const filteredCalls = useMemo(() => {
    if (!conversation) return []
    let calls = conversation.toolCalls

    if (toolFilter.length > 0) {
      calls = calls.filter(tc => toolFilter.includes(tc.name))
    }

    if (toolStatusFilter === 'success') {
      calls = calls.filter(tc => tc.result?.success !== false)
    } else if (toolStatusFilter === 'failure') {
      calls = calls.filter(tc => tc.result?.success === false)
    }

    return calls
  }, [conversation, toolFilter, toolStatusFilter])

  const successRate = useMemo(() => {
    if (!conversation || conversation.toolCalls.length === 0) return null
    const withResult = conversation.toolCalls.filter(tc => tc.result)
    if (withResult.length === 0) return null
    const successCount = withResult.filter(tc => tc.result!.success).length
    return Math.round((successCount / withResult.length) * 100)
  }, [conversation])

  const handleJumpToMessage = (_messageId: string) => {
    setActiveTab('conversation')
  }

  if (!conversation) return null

  const toggleToolFilter = (name: string) => {
    if (toolFilter.includes(name)) {
      setToolFilter(toolFilter.filter(n => n !== name))
    } else {
      setToolFilter([...toolFilter, name])
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 px-6 py-3 bg-white border-b text-sm">
        <span className="text-gray-600">
          共 {conversation.toolCalls.length} 次调用
        </span>
        {successRate !== null && (
          <span className="text-gray-600">
            成功率 {successRate}%
          </span>
        )}
        <span className="text-gray-400">|</span>

        <select
          value={toolStatusFilter}
          onChange={(e) => setToolStatusFilter(e.target.value as 'all' | 'success' | 'failure')}
          className="border rounded px-2 py-1 text-sm"
        >
          <option value="all">全部状态</option>
          <option value="success">成功</option>
          <option value="failure">失败</option>
        </select>
      </div>

      {toolNames.length > 0 && (
        <div className="flex flex-wrap gap-2 px-6 py-2 bg-gray-50 border-b">
          {toolNames.map(name => (
            <button
              key={name}
              onClick={() => toggleToolFilter(name)}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                toolFilter.length === 0 || toolFilter.includes(name)
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="ml-2">
          {filteredCalls.map((tc) => (
            <ToolTimelineItem key={tc.id + tc.timestamp} toolCall={tc} onJumpToMessage={handleJumpToMessage} />
          ))}
          {filteredCalls.length === 0 && (
            <div className="text-center text-gray-400 py-12">无匹配的工具调用</div>
          )}
        </div>
      </div>
    </div>
  )
}

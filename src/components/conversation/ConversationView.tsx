import { useMemo } from 'react'
import { Search, Eye, EyeOff } from 'lucide-react'
import { useAppStore } from '@/store'
import MessageBubble from './MessageBubble'

export default function ConversationView() {
  const { conversation, searchQuery, showMetaMessages, setSearchQuery, setShowMetaMessages } = useAppStore()

  const filteredMessages = useMemo(() => {
    if (!conversation) return []
    let msgs = conversation.messages

    if (!showMetaMessages) {
      msgs = msgs.filter(m => !m.isMeta)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      msgs = msgs.filter(m =>
        m.content.some(b => b.text?.toLowerCase().includes(q))
      )
    }

    return msgs
  }, [conversation, searchQuery, showMetaMessages])

  if (!conversation) return null

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-3 bg-white border-b">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索对话内容..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={() => setShowMetaMessages(!showMetaMessages)}
          className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 border rounded-lg"
        >
          {showMetaMessages ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          系统消息
        </button>
        <span className="text-xs text-gray-400">
          {filteredMessages.length} / {conversation.messages.length} 条消息
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {filteredMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
      </div>
    </div>
  )
}

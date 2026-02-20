import type { Message } from '@/types'
import { format } from 'date-fns'
import ContentBlockRenderer from './ContentBlockRenderer'

interface Props {
  message: Message
}

export default function MessageBubble({ message }: Props) {
  const isToolResultOnly = message.role === 'user' &&
    message.content.length > 0 &&
    message.content.every(b => b.type === 'tool_result')

  const isUser = message.role === 'user' && !isToolResultOnly
  const isSystem = message.role === 'system'

  const time = message.timestamp
    ? format(new Date(message.timestamp), 'HH:mm:ss')
    : ''

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <div className="bg-gray-100/80 backdrop-blur-sm rounded-full px-4 py-1.5 text-xs text-gray-500 max-w-2xl text-center">
          {message.content.map((b, i) => <span key={i}>{b.text}</span>)}
        </div>
      </div>
    )
  }

  return (
    <div className={`flex gap-3 my-5 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`
        flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm
        ${isUser ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' : 'bg-gradient-to-br from-gray-700 to-gray-800 text-white'}
      `}>
        {isUser ? 'U' : 'A'}
      </div>

      {/* Content */}
      <div className={`max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`
          rounded-2xl px-4 py-3 shadow-sm
          ${isUser
            ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-md'
            : 'bg-white border border-gray-100 text-gray-800 rounded-tl-md shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
          }
        `}>
          {message.content.map((block, i) => (
            <ContentBlockRenderer key={i} block={block} />
          ))}
        </div>

        {/* Meta info */}
        <div className={`flex items-center gap-2 mt-1.5 text-[11px] text-gray-400 ${isUser ? 'justify-end' : ''}`}>
          {time && <span>{time}</span>}
          {message.model && (
            <span className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500">{message.model}</span>
          )}
          {message.usage && (
            <span>{(message.usage.input_tokens + message.usage.output_tokens).toLocaleString()} tokens</span>
          )}
        </div>
      </div>
    </div>
  )
}

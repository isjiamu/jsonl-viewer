import type { ContentBlock } from '@/types'
import CollapsibleSection from './CollapsibleSection'

interface Props {
  block: ContentBlock
}

export default function ContentBlockRenderer({ block }: Props) {
  if (block.type === 'text') {
    return <div className="whitespace-pre-wrap break-words leading-relaxed">{block.text}</div>
  }

  if (block.type === 'thinking') {
    return (
      <div className="mt-3 rounded-lg overflow-hidden">
        <CollapsibleSection
          title="Thinking"
          className="border-l-2 border-purple-300 bg-purple-50/60 pl-3 pr-3 py-2"
          titleClassName="text-purple-600"
        >
          <div className="text-sm text-purple-800/80 whitespace-pre-wrap leading-relaxed mt-1">{block.text}</div>
        </CollapsibleSection>
      </div>
    )
  }

  if (block.type === 'tool_use') {
    return (
      <div className="mt-3 rounded-lg border border-gray-200/80 bg-gray-50/80 overflow-hidden text-gray-800">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200/60 bg-white/50">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{block.toolName}</span>
        </div>
        <CollapsibleSection title="参数" className="px-3 py-2" titleClassName="text-gray-500">
          <pre className="text-xs text-gray-600 bg-white rounded p-2 mt-1 overflow-x-auto border border-gray-100">
            {JSON.stringify(block.toolInput, null, 2)}
          </pre>
        </CollapsibleSection>
      </div>
    )
  }

  if (block.type === 'tool_result') {
    const isError = block.isError
    return (
      <div className={`mt-2 rounded-lg border overflow-hidden text-sm ${
        isError
          ? 'border-red-200 bg-red-50/80 text-red-900'
          : 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
      }`}>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b ${
          isError
            ? 'border-red-200/60 text-red-600 bg-red-100/40'
            : 'border-emerald-200/60 text-emerald-700 bg-emerald-100/40'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isError ? 'bg-red-500' : 'bg-emerald-500'}`} />
          {isError ? '失败' : '成功'}
        </div>
        <CollapsibleSection
          title="结果"
          defaultOpen={!!(block.text && block.text.length < 500)}
          className="px-3 py-2"
          titleClassName="text-gray-500"
        >
          <pre className="text-xs text-gray-700 whitespace-pre-wrap break-words overflow-x-auto max-h-64 overflow-y-auto mt-1">
            {block.text}
          </pre>
        </CollapsibleSection>
      </div>
    )
  }

  if (block.type === 'code') {
    return (
      <pre className="mt-3 bg-gray-900 text-gray-100 rounded-lg p-3 text-sm overflow-x-auto shadow-inner">
        <code>{block.text}</code>
      </pre>
    )
  }

  return null
}

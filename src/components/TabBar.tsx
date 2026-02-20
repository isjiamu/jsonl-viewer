import { MessageSquare, BarChart3, Wrench } from 'lucide-react'
import { useAppStore } from '@/store'

const tabs = [
  { id: 'conversation' as const, label: '对话', icon: MessageSquare },
  { id: 'analytics' as const, label: '分析', icon: BarChart3 },
  { id: 'tools' as const, label: '工具追踪', icon: Wrench },
]

export default function TabBar() {
  const { activeTab, setActiveTab } = useAppStore()

  return (
    <div className="flex border-b bg-white px-6">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setActiveTab(id)}
          className={`
            flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors
            ${activeTab === id
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'}
          `}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  )
}

import { useAppStore } from '@/store'
import UploadButton from '@/components/FileUpload'
import TabBar from '@/components/TabBar'
import Sidebar from '@/components/Sidebar'
import ConversationView from '@/components/conversation/ConversationView'
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard'
import ToolTraceView from '@/components/tools/ToolTraceView'

export default function App() {
  const { conversation, activeTab, parseErrors, skippedLines } = useAppStore()

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-5 py-3 flex items-center justify-between flex-shrink-0">
        <h1 className="text-lg font-semibold text-gray-800 tracking-tight">JSONL Viewer</h1>
        <UploadButton />
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {parseErrors.length > 0 && (
            <div className="mx-4 mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              {parseErrors.map((err, i) => (
                <p key={i} className="text-sm text-red-700">{err}</p>
              ))}
            </div>
          )}

          {skippedLines > 0 && (
            <div className="mx-4 mt-2 text-sm text-amber-600">
              已跳过 {skippedLines} 行无效数据
            </div>
          )}

          {conversation ? (
            <>
              <TabBar />
              <div className="flex-1 overflow-hidden">
                {activeTab === 'conversation' && <ConversationView />}
                {activeTab === 'analytics' && <AnalyticsDashboard />}
                {activeTab === 'tools' && <ToolTraceView />}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <p className="text-lg">选择左侧会话或上传 JSONL 文件</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

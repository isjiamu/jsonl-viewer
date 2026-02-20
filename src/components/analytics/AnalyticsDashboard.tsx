import { useMemo } from 'react'
import { MessageSquare, Coins, Clock, Wrench } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts'
import { useAppStore } from '@/store'
import StatCard from './StatCard'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export default function AnalyticsDashboard() {
  const { conversation } = useAppStore()

  const stats = useMemo(() => {
    if (!conversation) return null

    const userCount = conversation.messages.filter(m => m.role === 'user' && !m.isMeta).length
    const assistantCount = conversation.messages.filter(m => m.role === 'assistant').length
    const { totalInput, totalOutput } = conversation.tokenUsage
    const hasTokenData = totalInput > 0 || totalOutput > 0

    const [start, end] = conversation.metadata.timeRange
    let duration = ''
    if (start && end) {
      const ms = new Date(end).getTime() - new Date(start).getTime()
      const mins = Math.floor(ms / 60000)
      const secs = Math.floor((ms % 60000) / 1000)
      duration = mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
    }

    const turnData: { turn: number; input: number; output: number; cache_read: number; cache_creation: number }[] = []
    let turnIndex = 0
    for (const msg of conversation.messages) {
      if (msg.role === 'assistant' && msg.usage) {
        turnIndex++
        turnData.push({
          turn: turnIndex,
          input: msg.usage.input_tokens,
          output: msg.usage.output_tokens,
          cache_read: msg.usage.cache_read || 0,
          cache_creation: msg.usage.cache_creation || 0,
        })
      }
    }

    let cumulative = 0
    const cumulativeData = turnData.map(t => {
      cumulative += t.input + t.output
      return { turn: t.turn, total: cumulative }
    })

    const modelCounts: Record<string, number> = {}
    for (const msg of conversation.messages) {
      if (msg.model) {
        modelCounts[msg.model] = (modelCounts[msg.model] || 0) + 1
      }
    }
    const modelData = Object.entries(modelCounts).map(([name, value]) => ({ name, value }))

    const toolCounts: Record<string, number> = {}
    for (const tc of conversation.toolCalls) {
      toolCounts[tc.name] = (toolCounts[tc.name] || 0) + 1
    }
    const toolData = Object.entries(toolCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }))

    return {
      userCount, assistantCount, totalInput, totalOutput, hasTokenData,
      duration, turnData, cumulativeData, modelData, toolData,
      totalToolCalls: conversation.toolCalls.length,
    }
  }, [conversation])

  if (!stats) return null

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={MessageSquare} label="总消息数" value={stats.userCount + stats.assistantCount} detail={`用户 ${stats.userCount} / 助手 ${stats.assistantCount}`} />
        <StatCard icon={Coins} label="总 Token" value={stats.hasTokenData ? (stats.totalInput + stats.totalOutput).toLocaleString() : 'N/A'} detail={stats.hasTokenData ? `输入 ${stats.totalInput.toLocaleString()} / 输出 ${stats.totalOutput.toLocaleString()}` : '该格式不包含 token 数据'} />
        <StatCard icon={Clock} label="对话时长" value={stats.duration || 'N/A'} />
        <StatCard icon={Wrench} label="工具调用" value={stats.totalToolCalls} />
      </div>

      {stats.hasTokenData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border p-5">
            <h3 className="text-sm font-medium text-gray-700 mb-4">每轮 Token 用量</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.turnData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="turn" label={{ value: '轮次', position: 'insideBottom', offset: -5 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="input" name="输入" stackId="a" fill="#3b82f6" />
                <Bar dataKey="output" name="输出" stackId="a" fill="#10b981" />
                <Bar dataKey="cache_read" name="缓存读取" stackId="a" fill="#f59e0b" />
                <Bar dataKey="cache_creation" name="缓存创建" stackId="a" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border p-5">
            <h3 className="text-sm font-medium text-gray-700 mb-4">累计 Token 消耗</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.cumulativeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="turn" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" name="累计" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats.modelData.length > 0 && (
          <div className="bg-white rounded-xl border p-5">
            <h3 className="text-sm font-medium text-gray-700 mb-4">模型调用分布</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={stats.modelData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {stats.modelData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {stats.toolData.length > 0 && (
          <div className="bg-white rounded-xl border p-5">
            <h3 className="text-sm font-medium text-gray-700 mb-4">工具调用 TOP 10</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.toolData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="count" name="调用次数" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

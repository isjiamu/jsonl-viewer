import { useEffect, useState } from 'react'
import { MessageSquare, ChevronDown, ChevronRight, Loader2 } from 'lucide-react'
import { useAppStore } from '@/store'
import { parseJSONL } from '@/parsers'
import type { ProjectGroup } from '@/types/api'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export default function Sidebar() {
  const {
    projects, projectsLoading, selectedSessionPath, isParsing,
    setProjects, setProjectsLoading, setSelectedSessionPath,
    setFile, setConversation, setIsParsing, setParseErrors,
  } = useAppStore()
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  useEffect(() => {
    loadSessions()
  }, [])

  async function loadSessions() {
    setProjectsLoading(true)
    try {
      const res = await fetch('/api/sessions')
      const data: ProjectGroup[] = await res.json()
      setProjects(data)
    } catch {
      setProjects([])
    } finally {
      setProjectsLoading(false)
    }
  }

  async function selectSession(fullPath: string, title: string) {
    if (selectedSessionPath === fullPath) return
    setSelectedSessionPath(fullPath)
    setFile(title)
    setIsParsing(true)
    try {
      const res = await fetch(`/api/session-content?path=${encodeURIComponent(fullPath)}`)
      const text = await res.text()
      const result = parseJSONL(text)
      setConversation(result.conversation)
      setParseErrors(result.errors, result.skippedLines)
    } catch (e) {
      setParseErrors([`加载失败: ${e instanceof Error ? e.message : String(e)}`], 0)
    } finally {
      setIsParsing(false)
    }
  }

  function toggleProject(name: string) {
    setCollapsed(prev => ({ ...prev, [name]: !prev[name] }))
  }

  const totalSessions = projects.reduce((sum, p) => sum + p.sessions.length, 0)

  return (
    <div className="w-72 bg-white border-r flex flex-col h-full">
      <div className="px-4 py-3 border-b">
        <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          会话记录
        </div>
        <div className="text-xs text-gray-400 mt-0.5">
          {projectsLoading ? '加载中...' : `${totalSessions} 个会话`}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {projectsLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        )}

        {projects.map((project) => (
          <div key={project.dirName}>
            <button
              onClick={() => toggleProject(project.dirName)}
              className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-gray-500 hover:bg-gray-50 sticky top-0 bg-white z-10"
            >
              {collapsed[project.dirName]
                ? <ChevronRight className="w-3 h-3 flex-shrink-0" />
                : <ChevronDown className="w-3 h-3 flex-shrink-0" />
              }
              <span className="truncate">{project.projectName}</span>
              <span className="text-gray-300 ml-auto">{project.sessions.length}</span>
            </button>

            {!collapsed[project.dirName] && (
              <div>
                {project.sessions.map((session) => {
                  const isActive = selectedSessionPath === session.fullPath
                  const isLoading = isParsing && isActive
                  return (
                    <button
                      key={session.sessionId}
                      onClick={() => selectSession(session.fullPath, session.title)}
                      className={`w-full text-left px-4 py-2.5 pl-8 border-l-2 transition-colors ${
                        isActive
                          ? 'border-l-blue-500 bg-blue-50'
                          : 'border-l-transparent hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {isLoading
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 mt-0.5 flex-shrink-0" />
                          : <MessageSquare className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                        }
                        <div className="min-w-0 flex-1">
                          <div className={`text-sm leading-tight truncate ${isActive ? 'text-blue-700 font-medium' : 'text-gray-700'}`}>
                            {session.title}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                            {session.messageCount > 0 && (
                              <span>{session.messageCount} 条</span>
                            )}
                            {session.modified && (
                              <span>{formatDistanceToNow(new Date(session.modified), { locale: zhCN, addSuffix: true })}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

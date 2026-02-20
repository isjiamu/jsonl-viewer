export interface SessionItem {
  sessionId: string
  fullPath: string
  title: string
  messageCount: number
  created: string
  modified: string
  projectPath: string
}

export interface ProjectGroup {
  projectName: string
  dirName: string
  sessions: SessionItem[]
}

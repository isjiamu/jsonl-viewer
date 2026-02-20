import { create } from 'zustand'
import type { Conversation, ParseProgress } from '@/types'
import type { ProjectGroup } from '@/types/api'

type TabId = 'conversation' | 'analytics' | 'tools'

interface AppState {
  // Sessions
  projects: ProjectGroup[]
  projectsLoading: boolean
  selectedSessionPath: string | null

  // File & parsing
  fileName: string | null
  conversation: Conversation | null
  parseProgress: ParseProgress | null
  isParsing: boolean
  parseErrors: string[]
  skippedLines: number

  // UI
  activeTab: TabId
  searchQuery: string
  showMetaMessages: boolean
  toolFilter: string[]
  toolStatusFilter: 'all' | 'success' | 'failure'

  // Actions
  setProjects: (p: ProjectGroup[]) => void
  setProjectsLoading: (v: boolean) => void
  setSelectedSessionPath: (path: string | null) => void
  setFile: (name: string) => void
  setConversation: (conv: Conversation) => void
  setParseProgress: (progress: ParseProgress | null) => void
  setIsParsing: (v: boolean) => void
  setParseErrors: (errors: string[], skipped: number) => void
  setActiveTab: (tab: TabId) => void
  setSearchQuery: (q: string) => void
  setShowMetaMessages: (v: boolean) => void
  setToolFilter: (names: string[]) => void
  setToolStatusFilter: (s: 'all' | 'success' | 'failure') => void
  reset: () => void
}

const initialConvState = {
  fileName: null,
  conversation: null,
  parseProgress: null,
  isParsing: false,
  parseErrors: [],
  skippedLines: 0,
  activeTab: 'conversation' as TabId,
  searchQuery: '',
  showMetaMessages: false,
  toolFilter: [],
  toolStatusFilter: 'all' as const,
}

export const useAppStore = create<AppState>((set) => ({
  projects: [],
  projectsLoading: false,
  selectedSessionPath: null,
  ...initialConvState,
  setProjects: (p) => set({ projects: p }),
  setProjectsLoading: (v) => set({ projectsLoading: v }),
  setSelectedSessionPath: (path) => set({ selectedSessionPath: path }),
  setFile: (name) => set({ fileName: name }),
  setConversation: (conv) => set({ conversation: conv }),
  setParseProgress: (progress) => set({ parseProgress: progress }),
  setIsParsing: (v) => set({ isParsing: v }),
  setParseErrors: (errors, skipped) => set({ parseErrors: errors, skippedLines: skipped }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setShowMetaMessages: (v) => set({ showMetaMessages: v }),
  setToolFilter: (names) => set({ toolFilter: names }),
  setToolStatusFilter: (s) => set({ toolStatusFilter: s }),
  reset: () => set({ ...initialConvState, selectedSessionPath: null }),
}))

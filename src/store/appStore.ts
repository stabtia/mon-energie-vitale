import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { GeneratedContent, ChatMessage, Stats, ContentType, ContentFormat } from '@/types'
import { generateDailyContent, initOpenAI } from '@/services/openai'
import { nanoid } from './nanoid'

interface AppStore {
  // Theme
  darkMode: boolean
  toggleDarkMode: () => void

  // Auth
  isPremium: boolean
  setPremium: (v: boolean) => void

  // API Key
  openAIKey: string
  setOpenAIKey: (key: string) => void

  // Contents
  generatedContents: GeneratedContent[]
  isGenerating: boolean
  generateContent: (type: ContentType, format: ContentFormat) => Promise<void>
  toggleFavorite: (id: string) => void
  toggleDraft: (id: string) => void
  deleteContent: (id: string) => void
  updateContent: (id: string, updates: Partial<GeneratedContent>) => void

  // Chat
  chatHistory: ChatMessage[]
  addMessage: (message: ChatMessage) => void
  clearChat: () => void

  // Stats
  stats: Stats
}

const mockStats: Stats = {
  followers: 2847,
  followersGrowth: 12.4,
  engagement: 4.7,
  engagementGrowth: 0.8,
  reach: 18420,
  reachGrowth: 23.1,
  postsThisWeek: 5,
  avgLikes: 187,
  avgComments: 23,
  avgShares: 41,
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      darkMode: false,
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

      isPremium: false,
      setPremium: (v) => set({ isPremium: v }),

      openAIKey: '',
      setOpenAIKey: (key) => {
        set({ openAIKey: key })
        if (key) initOpenAI(key)
      },

      generatedContents: [],
      isGenerating: false,

      generateContent: async (type, format) => {
        set({ isGenerating: true })
        try {
          const raw = await generateDailyContent(type, format)
          const content: GeneratedContent = {
            id: nanoid(),
            createdAt: new Date(),
            type,
            format,
            hook: raw.hook ?? '',
            caption: raw.caption ?? '',
            cta: raw.cta ?? '',
            hashtags: Array.isArray(raw.hashtags) ? raw.hashtags : [],
            reelIdea: raw.reelIdea ?? '',
            carouselIdea: raw.carouselIdea ?? '',
            storyIdea: raw.storyIdea ?? '',
            visualIdea: raw.visualIdea ?? '',
            trendingMusic: raw.trendingMusic ?? '',
            bestPublishTime: raw.bestPublishTime ?? '07:00',
            viralityScore: (raw.viralityScore as 1 | 2 | 3 | 4 | 5) ?? 4,
            isFavorite: false,
            isDraft: false,
            platform: 'instagram',
          }
          set((s) => ({ generatedContents: [content, ...s.generatedContents] }))
        } finally {
          set({ isGenerating: false })
        }
      },

      toggleFavorite: (id) =>
        set((s) => ({
          generatedContents: s.generatedContents.map((c) =>
            c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
          ),
        })),

      toggleDraft: (id) =>
        set((s) => ({
          generatedContents: s.generatedContents.map((c) =>
            c.id === id ? { ...c, isDraft: !c.isDraft } : c
          ),
        })),

      deleteContent: (id) =>
        set((s) => ({
          generatedContents: s.generatedContents.filter((c) => c.id !== id),
        })),

      updateContent: (id, updates) =>
        set((s) => ({
          generatedContents: s.generatedContents.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      chatHistory: [],
      addMessage: (message) =>
        set((s) => ({ chatHistory: [...s.chatHistory, message] })),
      clearChat: () => set({ chatHistory: [] }),

      stats: mockStats,
    }),
    {
      name: 'vitalboost-store',
      partialize: (s) => ({
        darkMode: s.darkMode,
        isPremium: s.isPremium,
        openAIKey: s.openAIKey,
        generatedContents: s.generatedContents,
        chatHistory: s.chatHistory,
      }),
    }
  )
)

// Re-init OpenAI on load
const stored = localStorage.getItem('vitalboost-store')
if (stored) {
  try {
    const parsed = JSON.parse(stored)
    if (parsed?.state?.openAIKey) initOpenAI(parsed.state.openAIKey)
  } catch {}
}

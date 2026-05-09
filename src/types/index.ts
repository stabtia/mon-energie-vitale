export type ContentType =
  | 'motivation'
  | 'storytelling'
  | 'nutrition'
  | 'sport'
  | 'challenge'
  | 'citation'
  | 'wellbeing'
  | 'erreurs'
  | 'transformation'
  | 'habitudes'
  | 'mindset'
  | 'routine'
  | 'educatif'
  | 'viral'
  | 'vente'
  | 'premium'

export type ContentFormat = 'post' | 'reel' | 'carrousel' | 'story'

export type Platform = 'instagram' | 'tiktok' | 'facebook' | 'linkedin'

export type ViralityScore = 1 | 2 | 3 | 4 | 5

export interface GeneratedContent {
  id: string
  createdAt: Date
  type: ContentType
  format: ContentFormat
  hook: string
  caption: string
  cta: string
  hashtags: string[]
  reelIdea: string
  carouselIdea: string
  storyIdea: string
  visualIdea: string
  trendingMusic: string
  bestPublishTime: string
  viralityScore: ViralityScore
  isFavorite: boolean
  isDraft: boolean
  platform: Platform
}

export interface DailyContent {
  date: string
  contents: GeneratedContent[]
  generated: boolean
}

export interface Stats {
  followers: number
  followersGrowth: number
  engagement: number
  engagementGrowth: number
  reach: number
  reachGrowth: number
  postsThisWeek: number
  avgLikes: number
  avgComments: number
  avgShares: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface AppState {
  darkMode: boolean
  isPremium: boolean
  openAIKey: string
  generatedContents: GeneratedContent[]
  chatHistory: ChatMessage[]
  stats: Stats
}

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  motivation: 'Motivation',
  storytelling: 'Storytelling',
  nutrition: 'Nutrition',
  sport: 'Sport',
  challenge: 'Mini-défi',
  citation: 'Citation',
  wellbeing: 'Bien-être',
  erreurs: 'Erreurs fréquentes',
  transformation: 'Transformation',
  habitudes: 'Habitudes',
  mindset: 'Mindset',
  routine: 'Routine',
  educatif: 'Éducatif',
  viral: 'Viral',
  vente: 'Vente douce',
  premium: 'Contenu Premium',
}

export const CONTENT_TYPE_EMOJIS: Record<ContentType, string> = {
  motivation: '🔥',
  storytelling: '📖',
  nutrition: '🥗',
  sport: '💪',
  challenge: '🎯',
  citation: '💬',
  wellbeing: '✨',
  erreurs: '⚡',
  transformation: '🦋',
  habitudes: '🌱',
  mindset: '🧠',
  routine: '☀️',
  educatif: '📚',
  viral: '🚀',
  vente: '💎',
  premium: '👑',
}

export const FORMAT_LABELS: Record<ContentFormat, string> = {
  post: 'Post',
  reel: 'Reel',
  carrousel: 'Carrousel',
  story: 'Story',
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
}

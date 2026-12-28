// ============================================================
// MITRA AI 2.0 — Personal Memory & User Understanding Types
// ============================================================

export type Role = 'USER' | 'COUNSELLOR' | 'ADMIN'

export type MessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM'

export type MemoryType =
  | 'FACT'
  | 'PERSONAL_FACT'
  | 'PREFERENCE'
  | 'INTEREST'
  | 'GOAL'
  | 'HABIT'
  | 'IMPORTANT_EVENT'
  | 'RELATIONSHIP_CONTEXT'
  | 'COMMUNICATION_PREFERENCE'
  | 'EMOTIONAL_PATTERN'
  | 'EMOTIONAL_INSIGHT'
  | 'OTHER'

export type EmotionType =
  | 'SADNESS'
  | 'ANXIETY'
  | 'STRESS'
  | 'FRUSTRATION'
  | 'ANGER'
  | 'FEAR'
  | 'LONELINESS'
  | 'OVERWHELM'
  | 'BURNOUT'
  | 'JOY'
  | 'EXCITEMENT'
  | 'CALM'
  | 'RELIEF'
  | 'CONFUSION'
  | 'NEUTRAL'

export type EmotionIntensity = 'LOW' | 'MODERATE' | 'HIGH'

export interface UserMemoryItem {
  id: string
  userId: string
  memoryType: MemoryType
  content: string
  importance: number
  confidence: number
  sourceConversationId?: string | null
  createdAt: Date | string
  updatedAt: Date | string
  lastUsedAt?: Date | string | null
}

export interface UserEmotionalEventItem {
  id: string
  userId: string
  conversationId?: string | null
  emotion: EmotionType
  intensity: EmotionIntensity
  triggerContext: string
  confidence: number
  isImportant: boolean
  relativeTimeText?: string
  createdAt: Date | string
  lastReferencedAt?: Date | string | null
}

export interface CandidateMemory {
  content: string
  memoryType: MemoryType
  importance: number // 1 - 5
  confidence: number // 0.1 - 1.0
  isCorrection?: boolean
  isContradictionOrCorrection?: boolean
  replacesTopic?: string | null
  replacesKeyword?: string
}


export interface CandidateEmotionalEvent {
  emotion: EmotionType
  intensity: EmotionIntensity
  triggerContext: string
  confidence: number // 0.1 - 1.0
  isImportant: boolean
}

export interface PersonalizedMemoryContext {
  identityAndPreferences: string[]
  relevantMemories: {
    category: string
    content: string
    confidence: number
    recency?: string
  }[]
  emotionalHistory: {
    emotion: string
    intensity: string
    trigger: string
    relativeTime: string
  }[]
  communicationStyleGuidelines: string[]
}

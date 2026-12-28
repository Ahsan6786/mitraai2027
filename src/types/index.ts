// ============================================================
// MITRA AI 2.0 — Shared TypeScript Types
// ============================================================

export type Role = 'USER' | 'COUNSELLOR' | 'ADMIN'

export interface SessionPayload {
  userId: string
  email: string
  role: Role
  iat?: number
  exp?: number
}

export interface AuthUser {
  id: string
  email: string
  role: Role
  isActive: boolean
  emailVerified: boolean
  profile: UserProfile | null
}

export interface UserProfile {
  displayName: string | null
  avatarUrl: string | null
  preferredLanguage: string
  companionName: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface SignupInput {
  fullName: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginInput {
  email: string
  password: string
}

// ── Chat & Memory Types ────────────────────────────────────

export type MessageRoleType = 'USER' | 'ASSISTANT' | 'SYSTEM'
export type MemoryTypeEnum = 'FACT' | 'PREFERENCE' | 'GOAL' | 'EMOTIONAL_INSIGHT'

export interface ChatMessage {
  id: string
  conversationId: string
  role: MessageRoleType
  content: string
  createdAt: string
  metadata?: Record<string, unknown> | null
}

export interface ChatConversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  lastMessageAt: string
  messageCount?: number
  lastMessage?: string
}

export interface UserMemory {
  id: string
  memoryType: MemoryTypeEnum
  content: string
  importance: number
  createdAt: string
}

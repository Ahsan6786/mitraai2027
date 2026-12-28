// ============================================================
// MITRA AI 2.0 — Google Gemini Developer API Service Client
// Official Google AI Studio Authentication (generativelanguage.googleapis.com)
// Optimized for Sub-Second Time-to-First-Token
// ============================================================

import fs from 'node:fs'
import path from 'node:path'
import { GoogleGenAI, ThinkingLevel, type GenerateContentConfig } from '@google/genai'

export const DEFAULT_FAST_GEMINI_MODEL = 'gemini-flash-lite-latest'

let geminiClient: GoogleGenAI | null = null
let cachedApiKey: string | null = null

function readServerEnvVar(name: string): string | undefined {
  if (process.env.NODE_ENV !== 'production') {
    try {
      const envPath = path.join(process.cwd(), '.env')
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8')
        const regex = new RegExp(`^\\s*${name}\\s*=\\s*(.+)\\s*$`, 'm')
        const match = content.match(regex)
        if (match?.[1]) {
          const cleaned = match[1].trim().replace(/^['"]|['"]$/g, '').trim()
          if (cleaned) return cleaned
        }
      }
    } catch {
      // Fallback to process.env below
    }
  }
  return process.env[name]?.trim()
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = readServerEnvVar('GEMINI_API_KEY')
  if (!apiKey || apiKey === 'your-gemini-api-key-here') {
    throw new Error('GEMINI_API_KEY is not configured in server environment.')
  }

  if (geminiClient && cachedApiKey === apiKey) {
    return geminiClient
  }

  // Explicitly use Gemini Developer API (generativelanguage.googleapis.com) for AQ.* and AIza* keys
  geminiClient = new GoogleGenAI({
    apiKey,
    vertexai: false,
  })
  cachedApiKey = apiKey
  return geminiClient
}

export function getGeminiModel(): string {
  const configured = readServerEnvVar('GEMINI_MODEL')
  if (!configured || configured === 'gemini-2.5-flash') {
    return DEFAULT_FAST_GEMINI_MODEL
  }
  return configured
}

/**
 * Selects the fastest supported thinking configuration for the active model.
 * - `gemini-flash-lite*` / `gemini-3-flash*`: ThinkingLevel.MINIMAL (~0.8s TTFT)
 * - `gemini-3.7*` / `gemini-3.8*` / `gemini-4*`: ThinkingLevel.LOW
 */
export function getChatLatencyConfig(
  model: string
): Pick<GenerateContentConfig, 'thinkingConfig'> {
  const normalized = model.trim().toLowerCase()
  if (
    normalized.includes('flash-lite') ||
    normalized.startsWith('gemini-3-flash') ||
    normalized.startsWith('gemini-3.1-flash-lite') ||
    normalized.startsWith('gemini-3.5-flash-lite')
  ) {
    return { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
  }
  if (
    normalized.startsWith('gemini-4') ||
    normalized.startsWith('gemini-3.7') ||
    normalized.startsWith('gemini-3.8')
  ) {
    return { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
  }
  if (normalized.startsWith('gemini-2.5')) {
    return { thinkingConfig: { thinkingBudget: 0 } }
  }
  return {}
}

export interface StreamTimingMetrics {
  startTime: number
  firstTokenTime?: number
  endTime?: number
  ttftMs?: number
  totalDurationMs?: number
}

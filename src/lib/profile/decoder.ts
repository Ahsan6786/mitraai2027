// ============================================================
// MITRA AI 2.0 — Ultra-Resilient Personal Profile Decoder & Validator
// Pipeline: Unicode Normalize → Smart Quotes → Fences → Extract {...}
// → Quote/Format Repair → Caesar -2 Decode → JSON.parse() → Schema Validate
// ============================================================

import { z } from 'zod'
import type { MemoryType } from '@/lib/memory/types'

/**
 * Step 1: Normalizes raw input text:
 * - Strips zero-width and invisible unicode characters (\u200B-\u200D, \uFEFF, \u00AD, \u2060, \u200E, \u200F, \u180E).
 * - Converts non-standard unicode whitespace (\u00A0, \u1680, \u2000-\u200A, \u202F, \u205F, \u3000, \u2028, \u2029) to standard spaces.
 * - Converts smart double quotes (“ ” „ ‟ « ») to standard double quote (").
 * - Converts smart single quotes (‘ ’ ‚ ‛) to standard single quote (').
 * - Normalizes Windows (\r\n) and Mac (\r) line endings to Unix (\n).
 * - Trims outer whitespace.
 */
export function normalizeInputText(raw: string): string {
  if (!raw || typeof raw !== 'string') return ''
  return raw
    // 1. Strip invisible / zero-width characters
    .replace(/[\u200B-\u200D\uFEFF\u00AD\u2060\u200E\u200F\u180E]/g, '')
    // 2. Normalize unicode whitespace to ASCII space
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000\u2028\u2029]/g, ' ')
    // 3. Convert smart double quotes to standard double quote
    .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"')
    // 4. Convert smart single quotes to standard single quote
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    // 5. Normalize line breaks
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
}

/**
 * Step 2: Strips optional Markdown code fences (e.g. ```json, ```luqp, or generic ```).
 */
export function stripMarkdownFences(text: string): string {
  if (!text) return ''
  return text.replace(/```(?:[a-zA-Z0-9_\-]+)?\s*([\s\S]*?)\s*```/gi, '$1').trim()
}

/**
 * Step 3: Extracts potential JSON object candidates from text using balanced brace matching
 * and greedy outer range matching to locate the actual JSON object inside surrounding text.
 */
export function extractJsonCandidates(text: string): string[] {
  if (!text) return []
  const candidates: string[] = []

  const trimmed = normalizeInputText(text)
  if (!trimmed) return []

  // 1. Direct trimmed string if it begins and ends with curly braces
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    candidates.push(trimmed)
  }

  // 2. Unfenced string
  const unfenced = stripMarkdownFences(trimmed)
  if (unfenced && unfenced !== trimmed) {
    if (unfenced.startsWith('{') && unfenced.endsWith('}')) {
      candidates.push(unfenced)
    }
  }

  // 3. Balanced brace parser: find all outermost balanced { ... } blocks
  const stack: number[] = []
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '{') {
      stack.push(i)
    } else if (trimmed[i] === '}' && stack.length > 0) {
      const start = stack.pop()!
      if (stack.length === 0) {
        const block = trimmed.slice(start, i + 1).trim()
        if (block.length > 2 && !candidates.includes(block)) {
          candidates.push(block)
        }
      }
    }
  }

  // 4. Greedy match from first { to last }
  const firstBrace = trimmed.indexOf('{')
  const lastBrace = trimmed.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const greedy = trimmed.slice(firstBrace, lastBrace + 1).trim()
    if (!candidates.includes(greedy)) {
      candidates.push(greedy)
    }
  }

  // 5. Incomplete JSON candidate (has opening { but missing closing })
  if (firstBrace !== -1 && lastBrace === -1) {
    const incomplete = (trimmed.slice(firstBrace) + '\n}').trim()
    candidates.push(incomplete)
  }

  // 6. Fallback to full input if no brace candidates found
  if (candidates.length === 0 && trimmed.length > 0) {
    candidates.push(trimmed)
  }

  return candidates
}

/**
 * Step 4: Safely repairs malformed quotes, keywords and formatting:
 * - Repairs quotes between letters (e.g. w"ring / y"tkpi -> w'ring / y'tkpi).
 * - Restores unquoted JSON keywords shifted by Caesar (-2 or +2): lsjj/pwnn -> null, rpsc/vtwg -> true, dajqc/hcnug -> false.
 * - Removes trailing commas before closing braces/brackets.
 * - Strips single-line and multi-line comments.
 * - Replaces unescaped newlines inside strings.
 * - Wraps unquoted property keys.
 */
export function repairJsonFormatting(raw: string): string {
  if (!raw || typeof raw !== 'string') return ''

  let text = stripMarkdownFences(raw).trim()

  // Extract from first { to last }
  const first = text.indexOf('{')
  const last = text.lastIndexOf('}')
  if (first !== -1 && last !== -1 && last >= first) {
    text = text.slice(first, last + 1)
  } else if (first !== -1 && last === -1) {
    text = text.slice(first) + '\n}'
  }

  return text
    // 1. Repair unescaped inner quotes between word characters: e.g. "y"tkpi" or "don"t" -> "y'tkpi" or "don't"
    .replace(/([a-zA-Z0-9])"([a-zA-Z0-9])/g, "$1'$2")
    // 2. Restore unquoted keywords shifted or unshifted
    .replace(/(:\s*|[\[,]\s*)lsjj\b/gi, '$1null')
    .replace(/(:\s*|[\[,]\s*)rpsc\b/gi, '$1true')
    .replace(/(:\s*|[\[,]\s*)dajqc\b/gi, '$1false')
    .replace(/(:\s*|[\[,]\s*)pwnn\b/gi, '$1null')
    .replace(/(:\s*|[\[,]\s*)vtwg\b/gi, '$1true')
    .replace(/(:\s*|[\[,]\s*)hcnug\b/gi, '$1false')
    // 3. Remove comments
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // 4. Normalize single-quoted property keys: {'key': -> {"key":
    .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'\s*:/g, '"$1":')
    // 5. Normalize unescaped newlines in strings
    .replace(/(?<=:\s*"[^"]*)\r?\n(?=[^"]*")/g, '\\n')
    // 6. Remove trailing commas before } or ]
    .replace(/,\s*([\}\]])/g, '$1')
    // 7. Wrap unquoted property keys: { key: "value" } -> { "key": "value" }
    .replace(/([{,]\s*)([a-zA-Z0-9_\-]+)\s*:/g, '$1"$2":')
}

/**
 * Step 5: Caesar shift function:
 * Shifts ONLY alphabetic characters [a-z, A-Z].
 * Preserves JSON punctuation { } [ ] : , ", numbers, whitespace, newlines, and symbols.
 */
export function caesarShift(text: string, shift: number): string {
  if (!text || typeof text !== 'string') return ''
  const s = ((shift % 26) + 26) % 26
  if (s === 0) return text

  return text
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0)
      if (code >= 97 && code <= 122) {
        // Lowercase a-z
        return String.fromCharCode(((code - 97 + s) % 26) + 97)
      }
      if (code >= 65 && code <= 90) {
        // Uppercase A-Z
        return String.fromCharCode(((code - 65 + s) % 26) + 65)
      }
      return ch
    })
    .join('')
}

/**
 * Caesar −2 decoding for transfer/import format.
 * (Shift by -2, which is equivalent to +24 mod 26).
 */
export function caesarDecode(text: string, shift = 2): string {
  return caesarShift(text, -shift)
}

/**
 * Parses a sanitized JSON string with multiple recovery passes.
 */
export function cleanAndParseJson(raw: string): any {
  if (!raw || typeof raw !== 'string') return null

  const cleaned = repairJsonFormatting(raw)

  // Pass 1: Direct JSON.parse
  try {
    const direct = JSON.parse(cleaned)
    if (direct && typeof direct === 'object') return direct
  } catch {
    // Continue
  }

  // Pass 2: Trailing line comma cleanup
  try {
    const fixedLines = cleaned.replace(/,\s*$/gm, '').replace(/,\s*([\}\]])/g, '$1')
    const parsed = JSON.parse(fixedLines)
    if (parsed && typeof parsed === 'object') return parsed
  } catch {
    // Continue
  }

  // Pass 3: Replace single-quoted values with double-quoted values
  try {
    const singleQuotesReplaced = cleaned.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, '"$1"')
    const parsed = JSON.parse(singleQuotesReplaced)
    if (parsed && typeof parsed === 'object') return parsed
  } catch {
    // Failed JSON parse
  }

  return null
}

/**
 * Schema for safe Personal AI Profile fields.
 * Validates known core keys and allows optional voluntary fields.
 */
export const ProfileSchema = z
  .object({
    name: z.string().max(100).optional().nullable(),
    pronouns: z.string().max(50).optional().nullable(),
    occupation: z.string().max(200).optional().nullable(),
    location: z.string().max(200).optional().nullable(),
    hobbies: z.array(z.string().max(200)).max(50).optional().nullable(),
    goals: z.array(z.string().max(500)).max(50).optional().nullable(),
    preferences: z.record(z.string().max(300)).optional().nullable(),
    communication_style: z.string().max(500).optional().nullable(),
    important_people: z.record(z.string().max(300)).optional().nullable(),
    habits: z.array(z.string().max(300)).max(50).optional().nullable(),
    important_events: z.array(z.string().max(500)).max(50).optional().nullable(),
    projects_and_skills: z.array(z.string().max(300)).max(50).optional().nullable(),
    additional_context: z
      .union([z.record(z.string().max(500)), z.array(z.string().max(500)), z.string().max(1000)])
      .optional()
      .nullable(),
  })
  .passthrough()

export type ValidatedProfile = z.infer<typeof ProfileSchema>

/**
 * Normalizes raw object keys (handles CamelCase, snake_case, accidental spaces, Caesar-shifted keys, nested containers).
 */
export function normalizeProfileObject(rawObj: any): ValidatedProfile | null {
  if (!rawObj || typeof rawObj !== 'object') return null

  // Unwrap if array: [{ ... }]
  let target = Array.isArray(rawObj) ? rawObj[0] : rawObj
  if (!target || typeof target !== 'object') return null

  // Unwrap common wrapper keys: { profile: { ... } }, { user_profile: { ... } }, { data: { ... } }
  const wrapperKeys = [
    'profile',
    'user_profile',
    'userprofile',
    'personal_profile',
    'data',
    'result',
    'user',
    'response',
    'rtqhkng', // 'profile' shifted +2
  ]
  for (const wk of wrapperKeys) {
    if (target[wk] && typeof target[wk] === 'object' && !Array.isArray(target[wk])) {
      target = target[wk]
      break
    }
  }

  const normalized: ValidatedProfile = {}

  // Helper to safely parse string array from string or array
  function toArray(val: any): string[] | undefined {
    if (!val) return undefined
    if (Array.isArray(val)) {
      const arr = val.map((item) => String(item).trim()).filter((s) => s.length > 0)
      return arr.length > 0 ? Array.from(new Set(arr)) : undefined
    }
    if (typeof val === 'string') {
      const arr = val
        .split(/[,;\n•\-\*]/)
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter((s) => s.length > 0)
      return arr.length > 0 ? Array.from(new Set(arr)) : undefined
    }
    return undefined
  }

  // Helper to safely parse record
  function toRecord(val: any): Record<string, string> | undefined {
    if (!val || typeof val !== 'object') return undefined
    if (Array.isArray(val)) {
      const rec: Record<string, string> = {}
      val.forEach((item, idx) => {
        if (typeof item === 'string' && item.includes(':')) {
          const [k, ...rest] = item.split(':')
          rec[k.trim()] = rest.join(':').trim()
        } else if (typeof item === 'string') {
          rec[`item_${idx + 1}`] = item.trim()
        }
      })
      return Object.keys(rec).length > 0 ? rec : undefined
    }
    const rec: Record<string, string> = {}
    for (const [k, v] of Object.entries(val)) {
      if (v !== null && v !== undefined) {
        rec[String(k).trim()] = String(v).trim()
      }
    }
    return Object.keys(rec).length > 0 ? rec : undefined
  }

  // Iterate over all entries in target object and normalize recognized keys (with space-tolerant matching)
  for (const [rawKey, rawVal] of Object.entries(target)) {
    const k = rawKey.toLowerCase().replace(/[\s_\-]/g, '')
    const value = rawVal

    if (value === null || value === undefined) continue

    // Name
    if (['name', 'fullname', 'username', 'displayname', 'pcog'].includes(k)) {
      if (typeof value === 'string' && value.trim()) normalized.name = value.trim()
    }
    // Pronouns
    else if (['pronouns', 'preferredpronouns', 'genderpronouns', 'rtqpqwpu'].includes(k)) {
      if (typeof value === 'string' && value.trim()) normalized.pronouns = value.trim()
    }
    // Occupation / Education
    else if (
      [
        'occupation',
        'job',
        'profession',
        'career',
        'role',
        'work',
        'education',
        'studies',
        'fieldofstudy',
        'title',
        'qeewrcvkqp',
      ].includes(k)
    ) {
      if (typeof value === 'string' && value.trim()) normalized.occupation = value.trim()
    }
    // Location
    else if (['location', 'city', 'country', 'citycountry', 'place', 'residence', 'nqecvkqp'].includes(k)) {
      if (typeof value === 'string' && value.trim()) normalized.location = value.trim()
    }
    // Hobbies
    else if (['hobbies', 'interests', 'passions', 'activities', 'pastimes', 'leisure', 'jqddkgu'].includes(k)) {
      const arr = toArray(value)
      if (arr) normalized.hobbies = arr
    }
    // Goals
    else if (['goals', 'aspirations', 'objectives', 'targets', 'ambitions', 'plans', 'iqcnu'].includes(k)) {
      const arr = toArray(value)
      if (arr) normalized.goals = arr
    }
    // Preferences (Likes / Dislikes)
    else if (
      [
        'preferences',
        'keypreferences',
        'likes',
        'dislikes',
        'likesdislikes',
        'settings',
        'rtghgtgpegu',
      ].includes(k)
    ) {
      const rec = toRecord(value)
      if (rec) normalized.preferences = rec
      else {
        const arr = toArray(value)
        if (arr) {
          const recArr: Record<string, string> = {}
          arr.forEach((p, i) => { recArr[`pref_${i + 1}`] = p })
          normalized.preferences = recArr
        }
      }
    }
    // Communication Style
    else if (
      [
        'communicationstyle',
        'communication',
        'style',
        'tone',
        'conversationsstyle',
        'eqoowpkecvkqpuvang',
        'eqoowpkecvkqp_uvang',
      ].includes(k)
    ) {
      if (typeof value === 'string' && value.trim()) normalized.communication_style = value.trim()
    }
    // Important People & Relationships
    else if (
      [
        'importantpeople',
        'people',
        'relationships',
        'family',
        'friends',
        'contacts',
        'partner',
        'korqtvcpvrgqrng',
        'korqtvcpv_rgqrng',
      ].includes(k)
    ) {
      const rec = toRecord(value)
      if (rec) normalized.important_people = rec
      else {
        const arr = toArray(value)
        if (arr) {
          const recArr: Record<string, string> = {}
          arr.forEach((p, i) => { recArr[`person_${i + 1}`] = p })
          normalized.important_people = recArr
        }
      }
    }
    // Habits & Routines
    else if (['habits', 'routines', 'dailyhabits', 'dailyroutines', 'wellnesshabits', 'jcdkvu'].includes(k)) {
      const arr = toArray(value)
      if (arr) normalized.habits = arr
    }
    // Important Events & Milestones
    else if (
      [
        'importantevents',
        'events',
        'milestones',
        'upcomingevents',
        'dates',
        'korqtvcpvgxgpvu',
        'korqtvcpv_gxgpvu',
      ].includes(k)
    ) {
      const arr = toArray(value)
      if (arr) normalized.important_events = arr
    }
    // Projects & Skills
    else if (
      [
        'projectsandskills',
        'projects_and_skills',
        'projects',
        'skills',
        'work_projects',
        'rtqlgevu_cpf_umknnu',
        'umknnu',
      ].includes(k)
    ) {
      const arr = toArray(value)
      if (arr) normalized.projects_and_skills = arr
    }
    // Additional Context
    else if (
      [
        'additionalcontext',
        'additional_context',
        'context',
        'notes',
        'extrainfo',
        'cfckvkqpcn_eqpvgzv',
      ].includes(k)
    ) {
      if (typeof value === 'object') {
        const rec = toRecord(value)
        if (rec) normalized.additional_context = rec
      } else if (Array.isArray(value)) {
        const arr = toArray(value)
        if (arr) normalized.additional_context = arr
      } else if (typeof value === 'string' && value.trim()) {
        normalized.additional_context = { note: value.trim() }
      }
    }
    // Optional additional properties: keep in additional_context if recognized categories exist
    else if (typeof value === 'string' && value.trim() && value.length < 300) {
      if (typeof normalized.additional_context !== 'object' || Array.isArray(normalized.additional_context)) {
        normalized.additional_context = {}
      }
      ;(normalized.additional_context as Record<string, string>)[rawKey] = value.trim()
    }
  }

  return hasRecognizableFields(normalized) ? normalized : null
}

/**
 * Checks if a profile object contains at least one meaningful piece of information.
 */
export function hasRecognizableFields(profile: ValidatedProfile | null | undefined): boolean {
  if (!profile) return false
  return (
    Boolean(profile.name?.trim()) ||
    Boolean(profile.pronouns?.trim()) ||
    Boolean(profile.occupation?.trim()) ||
    Boolean(profile.location?.trim()) ||
    Boolean(profile.hobbies && profile.hobbies.length > 0) ||
    Boolean(profile.goals && profile.goals.length > 0) ||
    Boolean(profile.preferences && Object.keys(profile.preferences).length > 0) ||
    Boolean(profile.communication_style?.trim()) ||
    Boolean(profile.important_people && Object.keys(profile.important_people).length > 0) ||
    Boolean(profile.habits && profile.habits.length > 0) ||
    Boolean(profile.important_events && profile.important_events.length > 0) ||
    Boolean(profile.projects_and_skills && profile.projects_and_skills.length > 0)
  )
}

/**
 * Fallback freeform text extractor for key-value lists or bullet points.
 */
export function extractProfileFromFreeformText(text: string): ValidatedProfile | null {
  if (!text || typeof text !== 'string') return null

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const profile: ValidatedProfile = {}
  let currentArrayKey:
    | 'hobbies'
    | 'goals'
    | 'habits'
    | 'important_events'
    | 'projects_and_skills'
    | null = null

  for (const rawLine of lines) {
    const line = rawLine.replace(/^[#\*\-•\d\.]+\s*/, '').trim()

    // Detect Key: Value lines
    const colonIdx = line.indexOf(':')
    if (colonIdx !== -1) {
      const rawKey = line.slice(0, colonIdx).trim().toLowerCase().replace(/[\s_\-]/g, '')
      const val = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '')

      if (['name', 'fullname', 'pcog'].includes(rawKey) && val) {
        profile.name = val
        currentArrayKey = null
      } else if (['pronouns', 'rtqpqwpu'].includes(rawKey) && val) {
        profile.pronouns = val
        currentArrayKey = null
      } else if (['occupation', 'job', 'profession', 'career', 'qeewrcvkqp'].includes(rawKey) && val) {
        profile.occupation = val
        currentArrayKey = null
      } else if (['location', 'city', 'country', 'nqecvkqp'].includes(rawKey) && val) {
        profile.location = val
        currentArrayKey = null
      } else if (['communicationstyle', 'communication', 'style', 'eqoowpkecvkqpuvang'].includes(rawKey) && val) {
        profile.communication_style = val
        currentArrayKey = null
      } else if (['hobbies', 'interests', 'passions', 'jqddkgu'].includes(rawKey)) {
        currentArrayKey = 'hobbies'
        if (val) {
          profile.hobbies = val.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
        } else {
          profile.hobbies = profile.hobbies || []
        }
      } else if (['goals', 'aspirations', 'iqcnu'].includes(rawKey)) {
        currentArrayKey = 'goals'
        if (val) {
          profile.goals = val.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
        } else {
          profile.goals = profile.goals || []
        }
      } else if (['habits', 'routines', 'jcdkvu'].includes(rawKey)) {
        currentArrayKey = 'habits'
        if (val) {
          profile.habits = val.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
        } else {
          profile.habits = profile.habits || []
        }
      } else if (['importantevents', 'events', 'milestones', 'korqtvcpvgxgpvu'].includes(rawKey)) {
        currentArrayKey = 'important_events'
        if (val) {
          profile.important_events = val.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
        } else {
          profile.important_events = profile.important_events || []
        }
      } else if (['projectsandskills', 'projects', 'skills', 'rtqlgevu_cpf_umknnu'].includes(rawKey)) {
        currentArrayKey = 'projects_and_skills'
        if (val) {
          profile.projects_and_skills = val.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
        } else {
          profile.projects_and_skills = profile.projects_and_skills || []
        }
      } else {
        currentArrayKey = null
      }
    } else if (currentArrayKey && (line.startsWith('-') || line.startsWith('*') || line.startsWith('•'))) {
      const item = line.replace(/^[\*\-•\d\.]+\s*/, '').trim().replace(/^["']|["']$/g, '')
      if (item) {
        profile[currentArrayKey] = [...(profile[currentArrayKey] || []), item]
      }
    }
  }

  return hasRecognizableFields(profile) ? profile : null
}

/**
 * Decodes Caesar +2 encoded response (or plain JSON fallback),
 * parses the result as JSON, normalizes recognized fields, and returns preview profile.
 * 
 * Multi-Strategy Pipeline:
 * 1. Normalize input (remove invisible chars, convert smart quotes “ ” to ", normalize unicode spaces, line breaks).
 * 2. Extract JSON candidates (balanced braces, unfenced blocks, greedy ranges).
 * 3. Strategy 1: Caesar -2 decode candidate -> Repair JSON & unquoted keywords -> JSON.parse() -> Profile Normalize.
 * 4. Strategy 2: Pre-repair candidate -> Caesar -2 decode -> JSON.parse() -> Profile Normalize.
 * 5. Strategy 3: Direct unencoded JSON candidate -> Repair -> JSON.parse() -> Profile Normalize.
 * 6. Strategy 4: Caesar +2 (inverted shift) candidate -> Profile Normalize.
 * 7. Strategy 5: Freeform key-value line extractor.
 * 8. Granular diagnostic error reporting if all strategies fail.
 */
export function decodeAndValidateProfile(encodedText: string): {
  success: boolean
  profile?: ValidatedProfile
  rawDecodedText?: string
  error?: string
} {
  const normalizedInput = normalizeInputText(encodedText)
  if (!normalizedInput) {
    return { success: false, error: 'Please paste the Caesar +2 encoded response into the box.' }
  }

  // Check if braces exist in input
  const hasOpenBrace = normalizedInput.includes('{')
  const hasCloseBrace = normalizedInput.includes('}')

  if (!hasOpenBrace && !hasCloseBrace) {
    return {
      success: false,
      error: 'No JSON object found in the pasted response. Please make sure you copied the complete AI output.',
    }
  }

  const candidates = extractJsonCandidates(normalizedInput)
  if (candidates.length === 0) {
    return {
      success: false,
      error: 'No JSON object found in the pasted response. Please make sure you copied the complete AI output.',
    }
  }

  let foundParsedJson = false
  let foundValidCaesarJson = false

  // Evaluate each candidate
  for (const candidate of candidates) {
    // ── Strategy 1: Caesar -2 Decoded FIRST -> then Clean/Repair & Keyword Restore ──
    try {
      const decodedMinus2 = caesarDecode(candidate, 2)
      const parsedMinus2 = cleanAndParseJson(decodedMinus2)
      if (parsedMinus2 && typeof parsedMinus2 === 'object') {
        foundValidCaesarJson = true
        const normalized = normalizeProfileObject(parsedMinus2)
        if (normalized) {
          return {
            success: true,
            profile: normalized,
            rawDecodedText: JSON.stringify(normalized, null, 2),
          }
        }
      }

      // Freeform check on decoded candidate
      const freeformDecoded = extractProfileFromFreeformText(decodedMinus2)
      if (freeformDecoded) {
        return {
          success: true,
          profile: freeformDecoded,
          rawDecodedText: JSON.stringify(freeformDecoded, null, 2),
        }
      }
    } catch {
      // Continue
    }

    // ── Strategy 2: Pre-repair candidate -> Caesar -2 Decoded ───────────
    try {
      const repairedCandidate = repairJsonFormatting(candidate)
      const decodedMinus2 = caesarDecode(repairedCandidate, 2)
      const parsedMinus2 = cleanAndParseJson(decodedMinus2)
      if (parsedMinus2 && typeof parsedMinus2 === 'object') {
        foundValidCaesarJson = true
        const normalized = normalizeProfileObject(parsedMinus2)
        if (normalized) {
          return {
            success: true,
            profile: normalized,
            rawDecodedText: JSON.stringify(normalized, null, 2),
          }
        }
      }
    } catch {
      // Continue
    }

    // ── Strategy 3: Plain / Unencoded Raw JSON Candidate ─────────────────
    try {
      const parsedRaw = cleanAndParseJson(candidate)
      if (parsedRaw && typeof parsedRaw === 'object') {
        foundParsedJson = true
        const normalized = normalizeProfileObject(parsedRaw)
        if (normalized) {
          return {
            success: true,
            profile: normalized,
            rawDecodedText: JSON.stringify(normalized, null, 2),
          }
        }
      }
    } catch {
      // Continue
    }

    // ── Strategy 4: Caesar +2 (Inverted Shift / Shift 24) ────────────────
    try {
      const decodedPlus2 = caesarDecode(candidate, 24)
      const parsedPlus2 = cleanAndParseJson(decodedPlus2)
      if (parsedPlus2 && typeof parsedPlus2 === 'object') {
        const normalized = normalizeProfileObject(parsedPlus2)
        if (normalized) {
          return {
            success: true,
            profile: normalized,
            rawDecodedText: JSON.stringify(normalized, null, 2),
          }
        }
      }
    } catch {
      // Continue
    }
  }

  // ── Strategy 5: Full Freeform Extractor on raw input ─────────────────
  try {
    const freeformRaw = extractProfileFromFreeformText(normalizedInput)
    if (freeformRaw) {
      return {
        success: true,
        profile: freeformRaw,
        rawDecodedText: JSON.stringify(freeformRaw, null, 2),
      }
    }
  } catch {
    // Continue
  }

  // ── Specific Diagnostic Error Reporting ──────────────────────────────
  if (hasOpenBrace && !hasCloseBrace) {
    return {
      success: false,
      error: 'Incomplete JSON response (missing closing braces). Please make sure the entire response was copied.',
    }
  }

  if (foundValidCaesarJson) {
    return {
      success: false,
      error: 'Decoded JSON is valid, but the profile structure is incomplete or contains no recognized fields.',
    }
  }

  if (foundParsedJson) {
    return {
      success: false,
      error: 'JSON was found, but the Caesar +2 decoding could not be validated.',
    }
  }

  return {
    success: false,
    error: 'Corrupted JSON formatting in AI response. Could not parse valid JSON after recovery.',
  }
}

export interface MemoryCandidate {
  content: string
  memoryType: MemoryType
  importance: number
}

/**
 * Converts a validated profile into human-readable memory entries.
 */
export function profileToMemories(profile: ValidatedProfile): MemoryCandidate[] {
  const candidates: MemoryCandidate[] = []

  if (profile.name?.trim()) {
    candidates.push({
      content: `User's name is ${profile.name.trim()}.`,
      memoryType: 'PERSONAL_FACT',
      importance: 5,
    })
  }

  if (profile.pronouns?.trim()) {
    candidates.push({
      content: `User's preferred pronouns: ${profile.pronouns.trim()}.`,
      memoryType: 'PERSONAL_FACT',
      importance: 4,
    })
  }

  if (profile.occupation?.trim()) {
    candidates.push({
      content: `User's occupation / education: ${profile.occupation.trim()}.`,
      memoryType: 'FACT',
      importance: 4,
    })
  }

  if (profile.location?.trim()) {
    candidates.push({
      content: `User is located in ${profile.location.trim()}.`,
      memoryType: 'FACT',
      importance: 3,
    })
  }

  if (profile.communication_style?.trim()) {
    candidates.push({
      content: `User prefers communication style: ${profile.communication_style.trim()}.`,
      memoryType: 'COMMUNICATION_PREFERENCE',
      importance: 4,
    })
  }

  if (profile.hobbies && profile.hobbies.length > 0) {
    profile.hobbies.forEach((hobby) => {
      if (hobby.trim()) {
        candidates.push({
          content: `User enjoys: ${hobby.trim()}.`,
          memoryType: 'INTEREST',
          importance: 3,
        })
      }
    })
  }

  if (profile.goals && profile.goals.length > 0) {
    profile.goals.forEach((goal) => {
      if (goal.trim()) {
        candidates.push({
          content: `User goal: ${goal.trim()}.`,
          memoryType: 'GOAL',
          importance: 4,
        })
      }
    })
  }

  if (profile.preferences && Object.keys(profile.preferences).length > 0) {
    for (const [k, v] of Object.entries(profile.preferences)) {
      if (v?.trim()) {
        candidates.push({
          content: `User preference (${k}): ${v.trim()}.`,
          memoryType: 'PREFERENCE',
          importance: 3,
        })
      }
    }
  }

  if (profile.important_people && Object.keys(profile.important_people).length > 0) {
    for (const [relationship, person] of Object.entries(profile.important_people)) {
      if (person?.trim()) {
        candidates.push({
          content: `Important relationship (${relationship}): ${person.trim()}.`,
          memoryType: 'RELATIONSHIP_CONTEXT',
          importance: 4,
        })
      }
    }
  }

  if (profile.habits && profile.habits.length > 0) {
    profile.habits.forEach((habit) => {
      if (habit.trim()) {
        candidates.push({
          content: `User habit / routine: ${habit.trim()}.`,
          memoryType: 'HABIT',
          importance: 3,
        })
      }
    })
  }

  if (profile.important_events && profile.important_events.length > 0) {
    profile.important_events.forEach((event) => {
      if (event.trim()) {
        candidates.push({
          content: `Important event / milestone: ${event.trim()}.`,
          memoryType: 'IMPORTANT_EVENT',
          importance: 4,
        })
      }
    })
  }

  if (profile.projects_and_skills && profile.projects_and_skills.length > 0) {
    profile.projects_and_skills.forEach((item) => {
      if (item.trim()) {
        candidates.push({
          content: `User project / skill: ${item.trim()}.`,
          memoryType: 'FACT',
          importance: 3,
        })
      }
    })
  }

  if (profile.additional_context) {
    if (Array.isArray(profile.additional_context)) {
      profile.additional_context.forEach((ctx) => {
        if (typeof ctx === 'string' && ctx.trim()) {
          candidates.push({
            content: `Personal context: ${ctx.trim()}.`,
            memoryType: 'PERSONAL_FACT',
            importance: 3,
          })
        }
      })
    } else if (typeof profile.additional_context === 'object') {
      for (const [k, v] of Object.entries(profile.additional_context)) {
        if (typeof v === 'string' && v.trim()) {
          candidates.push({
            content: `Personal context (${k}): ${v.trim()}.`,
            memoryType: 'PERSONAL_FACT',
            importance: 3,
          })
        }
      }
    } else if (typeof profile.additional_context === 'string' && (profile.additional_context as string).trim()) {
      candidates.push({
        content: `Personal context: ${(profile.additional_context as string).trim()}.`,
        memoryType: 'PERSONAL_FACT',
        importance: 3,
      })
    }
  }

  return candidates
}

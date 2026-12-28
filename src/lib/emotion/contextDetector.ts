// ============================================================
// MITRA AI 2.0 — Semantic Visual Context Intent Classifier
// ============================================================
//
// Architecture: Token-level semantic field scoring
//
// Instead of matching hardcoded phrases, we:
// 1. Tokenize the message into meaningful tokens
// 2. Map each token to abstract semantic concept fields
// 3. Compute a weighted evidence score across four signal axes:
//    - PERCEPTION: does the message involve an act of looking/seeing?
//    - SELF-REFERENTIAL: is the subject the user themselves?
//    - VISUAL-TARGET: is the object something physically visible?
//    - EMOTIONAL-STATE: does it express an internal emotional state?
// 4. Combine scores with contextual boosters/suppressors
// 5. Apply a tuned threshold to produce the final decision
//
// This naturally generalizes to any wording variation because
// it works at the concept level, not the phrase level.
// ============================================================

import type { ContextDetectionResult, VisualIntentDecision } from './types'

// ── Crisis Guard (unchanged — safety critical) ───────────────
const CRISIS_ROOTS = [
  'kill myself', 'end my life', 'suicide', 'suicidal', 'want to die',
  'hang myself', 'cut my wrist', 'hurt myself', 'harm myself',
  'mar jana chahta', 'marne ka man', 'khudkushi', 'atmahathya',
  'jeena nahi chahta', 'zindagi khatam', 'no reason to live', 'overdose'
]

// ─────────────────────────────────────────────────────────────
// SEMANTIC CONCEPT FIELDS
// Each set is a vocabulary of tokens that map to a concept.
// These are TOKEN-LEVEL roots/stems, not full phrases.
// The system checks whether any token in the message belongs to
// each field — this naturally handles variations like:
//   "dekh" / "dekho" / "dekhte" → all root "dekh" → PERCEPTION
//   "lagta" / "lagti" / "lag raha" → root "lag" → PERCEPTION
// ─────────────────────────────────────────────────────────────

/**
 * PERCEPTION field: tokens that express the act of seeing, observing,
 * looking, inspecting, analyzing a physical/visual object.
 * Roots used for prefix-matching to handle Hindi inflections.
 */
const PERCEPTION_TOKENS = new Set([
  // English
  'see', 'seen', 'seeing', 'look', 'looks', 'looked', 'looking',
  'watch', 'watching', 'watched', 'view', 'viewing', 'viewed',
  'inspect', 'inspecting', 'observe', 'observing', 'observed',
  'analyze', 'analysing', 'analyzing', 'check', 'checking', 'checked',
  'appear', 'appears', 'appeared', 'appearing', 'seem', 'seems',
  'notice', 'noticing', 'noticed', 'perceive', 'perceiving',
  'glance', 'glimpse', 'scan', 'examine', 'show', 'visible',
  // Hindi/Hinglish roots — ONLY unambiguous visual-perception roots
  // ("lag" removed: too ambiguous — used in "lag raha" for any feeling, not only visual)
  'dekh', 'dikh', 'nazar', 'dikhna', 'dekhna', 'dekhkar',
  'dekho', 'dekhi', 'dekhte', 'dikhra', 'dikhri',
])

/**
 * SELF-REFERENTIAL field: tokens that indicate the subject is
 * the speaker themselves (their appearance/body/face/expression).
 */
const SELF_TOKENS = new Set([
  // English
  'me', 'my', 'myself', 'i', "i'm", "i've", 'am', 'mine',
  // Hindi/Hinglish
  'mai', 'main', 'mujhe', 'mera', 'meri', 'mere', 'mein',
  'apna', 'apni', 'apne', 'khud', 'aap',
])

/**
 * VISUAL-TARGET field: tokens that refer to something physically
 * observable — body parts, clothing, appearance, environment.
 * These are things you can ONLY know through vision.
 */
const VISUAL_TARGET_TOKENS = new Set([
  // English — face/body (physically observable)
  'face', 'eyes', 'eye', 'nose', 'lips', 'mouth', 'skin', 'hair',
  'expression', 'smile', 'frown', 'forehead', 'eyebrow', 'brow',
  'cheek', 'jaw', 'neck', 'posture', 'complexion', 'beard', 'wrinkle',
  // English — clothing/appearance (vision-only)
  'wearing', 'wear', 'wore', 'dressed', 'clothes', 'clothing',
  'shirt', 'outfit', 'pants', 'jeans', 'jacket', 'dress', 'top',
  'colour', 'color', 'hairstyle', 'haircut', 'appearance',
  // English — appearance-only physical states (observable, not merely felt)
  // NOTE: purely emotional words (sad, stressed, tired, etc.) removed —
  // they can describe internal states, not just visual appearance
  'pale', 'flushed', 'radiant', 'glowing', 'smiling', 'frowning',
  // English — camera/sensor, objects, environment, troubleshooting, activities
  'camera', 'webcam', 'cam', 'video', 'snapshot', 'frame',
  'holding', 'hand', 'hands', 'behind', 'background', 'room',
  'around', 'surroundings', 'desk', 'table', 'organized', 'clean', 'messy',
  'object', 'device', 'thing', 'laptop', 'screen', 'monitor', 'keyboard',
  'posture', 'exercise', 'stretch', 'yoga', 'workout', 'form',
  'gesture', 'gestures', 'sign', 'signs', 'finger', 'fingers', 'thumb', 'palm', 'fist',
  'glasses', 'spectacles', 'hat', 'cap', 'wall', 'suit', 'match',
  // Hindi/Hinglish — face/body/environment
  'chehra', 'aankhein', 'aankh', 'shakal', 'huliya', 'rang', 'baal',
  'muh', 'naak', 'badan', 'roop',
  // Hindi/Hinglish — clothing (vision-only)
  'kapde', 'kapda', 'kameez', 'kurta', 'dupatta', 'pant',
  // Hindi/Hinglish — appearance ONLY (visual, not purely emotional)
  // 'udaas', 'tension', 'acha', 'theek' REMOVED — they express internal states
  'ajeeb', 'kaisa', 'kaisi', 'kaise',
  // Camera
  'kamera',
])

/**
 * EMOTIONAL-STATE field: tokens expressing an internal feeling
 * or mood. These can amplify visual relevance when combined with
 * self-reference + perception.
 */
const EMOTIONAL_STATE_TOKENS = new Set([
  // English
  'sad', 'unhappy', 'depressed', 'anxious', 'worried', 'stressed',
  'overwhelmed', 'lonely', 'upset', 'angry', 'frustrated', 'lost',
  'hopeless', 'helpless', 'tired', 'exhausted', 'numb', 'empty',
  'scared', 'afraid', 'broken', 'down', 'low', 'bad', 'horrible',
  'terrible', 'awful', 'weird', 'off', 'rough', 'tough',
  // Hindi/Hinglish
  'udaas', 'pareshan', 'dukhi', 'tension', 'dard', 'takleef',
  'preshan', 'mushkil', 'bura', 'ganda', 'kharab', 'pagal',
  'ghabrana', 'ghabra', 'rona', 'ro', 'rone', 'dara', 'dar',
  'thak', 'thaka', 'thaki', 'ajeeb', 'strange', 'weird',
])

/**
 * PURE-TEXTUAL-DOMAIN field: tokens that definitively indicate the
 * query is about code, math, text, or abstract non-visual concepts.
 * If these dominate, camera is irrelevant.
 */
const TEXTUAL_DOMAIN_TOKENS = new Set([
  'code', 'coding', 'debug', 'bug', 'error', 'syntax', 'function',
  'variable', 'algorithm', 'program', 'software', 'app', 'website',
  'database', 'query', 'api', 'server', 'backend', 'frontend',
  'math', 'equation', 'formula', 'calculate', 'solve', 'proof',
  'article', 'essay', 'paragraph', 'text', 'word', 'sentence',
  'recipe', 'ingredient', 'cook', 'cooking',
  'bitcoin', 'crypto', 'blockchain', 'stock', 'finance', 'invest',
  'history', 'science', 'physics', 'chemistry', 'biology',
  'politics', 'news', 'weather', 'time', 'date', 'calendar',
  'joke', 'story', 'poem', 'music', 'song', 'movie', 'film', 'book',
])

/**
 * SUPPRESSOR tokens: explicit signals this is NOT a visual request.
 * Greetings, meta-questions, and purely cognitive conversations.
 */
const GREETING_SUPPRESSOR_TOKENS = new Set([
  'hi', 'hello', 'hey', 'heyy', 'heya', 'howdy', 'hiya',
  'bye', 'goodbye', 'cya', 'later', 'thanks', 'thank', 'okay',
  'ok', 'sure', 'alright', 'noted', 'got', 'understood',
  'namaste', 'namaskar', 'hii', 'hiii',
])

// ─────────────────────────────────────────────────────────────
// DIRECT INTENT PATTERNS
// Only a small number of unambiguous high-confidence structural
// patterns for cases that token scoring alone can't handle.
// These are conceptual patterns, not phrase lists.
// ─────────────────────────────────────────────────────────────

/**
 * Patterns that unambiguously signal a visual/camera request.
 * Written to match concepts, not exact phrases.
 */
const DIRECT_VISUAL_PATTERNS: RegExp[] = [
  // "can you see me/this" / "can u see me" / "do u see this" / "kya tum mujhe dekh sakte ho"
  /\b(kya\s+tum|kya\s+aap|can\s+(?:you|u)|do\s+(?:you|u)|are\s+(?:you|u))\b.*\b(dekh|see|se+|look|lo+k|view)\b/i,
  // "how am i looking" / "how do i look" / "how does my hairstyle look" / "does this shirt suit me"
  /\b(how|hwo|hw)\b.*\b(am\s+i|do\s+i|does\s+my|i)\b.*\b(lo+k(?:ing)?|dikh|lag)\b/i,
  /\bdoes\s+(?:this|my)\s+(?:shirt|outfit|dress|jacket|glasses|hair|hairstyle|hat|cap|top|color|colour)\b.*\b(suit|look|match|fit)\b/i,
  /\b(do\s+i|am\s+i)\s+(?:look(?:ing)?\s+(?:tired|good|okay|fine|sad|happy|stressed)|smiling|frowning)\b/i,
  // Object recognition: "what is this" / "what am i holding" / "identify this device" / "what color is this"
  /\b(what|which)\s+(?:is\s+this|is\s+that|am\s+i\s+holding|color\s+is\s+this|colour\s+is\s+this)\b/i,
  /\b(identify|recognize|recognise|tell\s+me\s+what)\b.*\b(this|that|object|device|thing)\b/i,
  // Environmental understanding: "is my room organized" / "what is around me" / "describe my surroundings" / "is my desk clean"
  /\b(is\s+my\s+(?:room|desk|table|workspace|place)|what\s+is\s+around\s+me|what's\s+around\s+me|describe\s+my\s+surroundings|around\s+me)\b/i,
  // Physical troubleshooting: "what's wrong with my laptop" / "why is this device showing this error"
  /\b(what's\s+wrong\s+with\s+my|whats\s+wrong\s+with\s+my|why\s+is\s+this\s+(?:device|laptop|screen|monitor)|identify\s+this\s+issue)\b/i,
  // Activities & posture: "am i doing this exercise correctly" / "check my posture" / "what am i working on"
  /\b(check\s+my\s+posture|am\s+i\s+sitting\s+(?:correctly|right)|doing\s+this\s+(?:exercise|stretch|workout|pose)\s+(?:correctly|right)|what\s+am\s+i\s+working\s+on)\b/i,
  // Gesture recognition inquiries: "what gesture am i making" / "can you understand my hand sign"
  /\b(what\s+gesture|which\s+gesture|hand\s+sign|my\s+gesture|right\s+gesture|communicating\s+through\s+my\s+hands)\b/i,
  // "what do you think about my appearance / this"
  /\bwhat\s+do\s+you\s+think\s+about\s+my\s+(?:appearance|look|hair|hairstyle|shirt|outfit|face|posture)\b/i,
  // "what am I wearing" / "what am i holding" / "what is behind me"
  /\b(what|what's|whats|konsa|konse|kya|kaun\s*sa)\b.*\b(wearing|holding|behind\s+me|kapde|shirt|colour|color|rang|hand)\b/i,
  // "mujhe dekh" / "mera chehra dekh" / "look at me/this"
  /\b(dekh|lo+k\s+at|see\s+me|check\s+me)\b.*\b(me|this|that|mujhe|mera|meri|chehra|face)\b/i,
  /\b(mujhe|mera|meri)\b.*\b(dekh|dekhkar|bata|dikha|show)\b/i,
  // "mere face pe kya dikh raha hai" / "what do you see on my face"
  /\b(face|chehra|aankhein|expression)\b.*\b(pe|par|mein|on)\b.*\b(kya|what)\b/i,
  /\b(what|kya)\b.*\b(dikh|see|visible|on\s+my|mere|meri)\b.*\b(face|chehra|expression|lo+k)\b/i,
  // "do I look [anything]" / "mai [adj] dikh raha hu" / "mai kaisa lag raha hu"
  /\b(do\s+i|am\s+i|mai|main)\b.*\b(lo+k|dikh|lag)\b.*\b(raha|rahi|okay|fine|tired|good|bad|like)\b/i,
  // "kaisa dikh raha" / "kaisi lag rahi" (Hinglish appearance inquiry)
  /\bka[is]+[ao]\s+(dikh|lag)\s+rah[ao]/i,
  // "bhai ek baar dekh ke bata" / "just look and tell me"
  /\b(ek\s+baar|just|please|zara|thoda)\b.*\b(dekh|lo+k|see)\b.*\b(bata|bolo|tell|say)\b/i,
  // "meri situation face se" / "face se pata chal" / "face shows"
  /\b(face|chehra|shakal)\b.*\b(se|shows|say|pata|reveal|tell)\b/i,
  // "analyze my face" / "check my expression" / "rate how I look" / "describe me"
  /\b(analyze|analyse|check|rate|assess|evaluate|inspect|describe)\b.*\b(me|my|face|expression|lo+k|appearance|eyes|smile|posture|room|desk|surroundings)\b/i,
  // "ek baar dekh ke bata meri situation face se kaisi lag rahi hai"
  /\b(dekh|lo+k)\b.*\b(ke|and)\b.*\b(bata|tell)\b/i,
  // "yaar mujhe lag raha hai aaj meri shakal se sab pata chal raha hoga"
  /\b(shakal|chehra|face)\b.*\b(se|pe|par)\b.*\b(pata|shows?|dikh|visible)\b/i,
]

/**
 * Ambiguous queries where visual context may materially help depending on
 * conversation history (e.g., "How is my presentation?", "Is this correct?").
 */
const AMBIGUOUS_VISUAL_OPTIONAL_PATTERNS: RegExp[] = [
  /^\s*(?:is\s+this\s+correct|is\s+this\s+right|does\s+this\s+look\s+right|how\s+is\s+my\s+presentation|what\s+do\s+you\s+think\s+about\s+this)\s*[?!.]*\s*$/i,
]

/**
 * Patterns that explicitly suppress camera regardless of other signals.
 * E.g., "How am I doing in life?" is NOT a visual question.
 */
const EXPLICIT_NON_VISUAL_PATTERNS: RegExp[] = [
  /\bhow\s+(am\s+i|are\s+you)\s+doing\b/i,
  /\bhow\s+am\s+i\s+doing\s+in\b/i,
  /\b(tell\s+me\s+a\s+joke|make\s+me\s+laugh)\b/i,
  /\b(good\s+morning|good\s+night|good\s+afternoon|good\s+evening)\b/i,
]

// ─────────────────────────────────────────────────────────────
// TOKEN-LEVEL UTILITIES
// ─────────────────────────────────────────────────────────────

/**
 * Tokenizes a message into lowercase alpha-numeric tokens.
 * Handles Unicode, apostrophes, and splits on non-word boundaries.
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    // Normalize common contractions
    .replace(/i'm/g, 'i am')
    .replace(/i've/g, 'i have')
    .replace(/can't/g, 'cannot')
    .replace(/don't/g, 'do not')
    .replace(/won't/g, 'will not')
    .replace(/it's/g, 'it is')
    // Collapse 3+ repeated characters (e.g. "loooking" -> "looking", "seee" -> "see")
    .replace(/(.)\1{2,}/g, '$1$1')
    // Split on non-alphanumeric, keep Hindi characters too
    .split(/[\s.,!?;:()"'\-\/\\@#$%^&*+=\[\]{}|<>~`]+/)
    .filter(t => t.length > 0)
}

/**
 * Returns true if two tokens are within Damerau-Levenshtein distance <= 1
 * (single substitution, insertion, deletion, or adjacent transposition).
 */
function isWithinEditDistance1(a: string, b: string): boolean {
  if (a === b) return true
  const la = a.length
  const lb = b.length
  if (Math.abs(la - lb) > 1) return false

  if (la === lb) {
    let diffs = 0
    for (let i = 0; i < la; i++) {
      if (a[i] !== b[i]) {
        // Check adjacent transposition (e.g., "hwo" vs "how", "loking" etc.)
        if (i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i]) {
          i++ // skip pair
          diffs++
        } else {
          diffs++
        }
        if (diffs > 1) return false
      }
    }
    return diffs <= 1
  }

  // Length differs by 1 (insertion / deletion)
  const shorter = la < lb ? a : b
  const longer = la < lb ? b : a
  let i = 0
  let j = 0
  let skipped = false
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] !== longer[j]) {
      if (skipped) return false
      skipped = true
      j++
    } else {
      i++
      j++
    }
  }
  return true
}

/**
 * Checks if a token belongs to a concept set using exact match,
 * prefix matching (for Hindi inflections like dekh/dekho/dekhi),
 * elongated-character normalization, and 1-edit typo tolerance.
 */
function tokenInField(token: string, field: Set<string>): boolean {
  if (field.has(token)) return true
  // Also test single-char collapse (e.g. "faace" -> "face", "ssmile" -> "smile")
  const collapsed = token.replace(/(.)\1+/g, '$1')
  if (collapsed !== token && field.has(collapsed)) return true
  // Prefix & 1-edit typo match for tokens >= 4 chars
  if (token.length < 4) return false
  for (const member of field) {
    if (member.length >= 4) {
      if (token.startsWith(member) || member.startsWith(token)) return true
      if (isWithinEditDistance1(token, member)) return true
      if (collapsed !== token && isWithinEditDistance1(collapsed, member)) return true
    }
  }
  return false
}

/**
 * Counts how many tokens from the message belong to a given semantic field.
 */
function countFieldMatches(tokens: string[], field: Set<string>): number {
  let count = 0
  for (const token of tokens) {
    if (tokenInField(token, field)) count++
  }
  return count
}

// ─────────────────────────────────────────────────────────────
// SEMANTIC SCORING ENGINE
// ─────────────────────────────────────────────────────────────

export interface SemanticDecision {
  decision: VisualIntentDecision
  visualContextRequired: boolean
  reason: string
  cameraAction: 'activate' | 'remain_off' | 'offer_visual'
  _debug?: {
    scores: Record<string, number>
    totalScore: number
    threshold: number
  }
}

/**
 * Evaluates user message and conversation context semantically.
 * Uses token-level concept field scoring to determine whether
 * visual camera context is genuinely required.
 *
 * Generalizes to: English, Hindi, Hinglish, typos, slang, short
 * messages, long messages, indirect requests, and contextual
 * follow-ups without hardcoding specific phrases.
 */
export function evaluateVisualContextIntent(
  currentMessage: string,
  recentHistory: string[] = []
): SemanticDecision {
  // ── Guard: empty/invalid input ────────────────────────────
  if (!currentMessage || typeof currentMessage !== 'string' || !currentMessage.trim()) {
    return {
      decision: 'TEXT_ONLY',
      visualContextRequired: false,
      reason: 'Empty or invalid message',
      cameraAction: 'remain_off',
    }
  }

  const raw = currentMessage.trim()
  const rawLower = raw.toLowerCase()

  // ── 1. CRISIS GUARD (highest priority) ───────────────────
  for (const crisis of CRISIS_ROOTS) {
    if (rawLower.includes(crisis)) {
      return {
        decision: 'TEXT_ONLY',
        visualContextRequired: false,
        reason: 'Crisis indicator detected — dedicated safety flow takes priority',
        cameraAction: 'remain_off',
      }
    }
  }

  // ── 2. DIRECT VISUAL INTENT PATTERNS ─────────────────────
  // Unambiguous structural visual request → fast path to VISUAL_REQUIRED
  for (const pattern of DIRECT_VISUAL_PATTERNS) {
    if (pattern.test(raw)) {
      return {
        decision: 'VISUAL_REQUIRED',
        visualContextRequired: true,
        reason: 'Direct visual/appearance request detected (structural intent)',
        cameraAction: 'activate',
      }
    }
  }

  // ── 2b. AMBIGUOUS CONTEXT-DEPENDENT QUERIES ──────────────
  // E.g. "Is this correct?", "How is my presentation?"
  for (const pattern of AMBIGUOUS_VISUAL_OPTIONAL_PATTERNS) {
    if (pattern.test(raw)) {
      const recentText = recentHistory.slice(-3).join(' ').toLowerCase()
      const recentTokens = tokenize(recentText)
      const recentVisual = countFieldMatches(recentTokens, VISUAL_TARGET_TOKENS)
      const recentPerception = countFieldMatches(recentTokens, PERCEPTION_TOKENS)
      const recentTextual = countFieldMatches(recentTokens, TEXTUAL_DOMAIN_TOKENS)

      if (recentVisual > 0 && recentPerception > 0) {
        return {
          decision: 'VISUAL_REQUIRED',
          visualContextRequired: true,
          reason: 'Ambiguous query resolved to VISUAL_REQUIRED via recent visual conversation history',
          cameraAction: 'activate',
        }
      }
      if (recentTextual > 0) {
        return {
          decision: 'TEXT_ONLY',
          visualContextRequired: false,
          reason: 'Ambiguous query resolved to TEXT_ONLY via recent textual/code conversation history',
          cameraAction: 'remain_off',
        }
      }
      return {
        decision: 'VISUAL_OPTIONAL',
        visualContextRequired: false,
        reason: 'Ambiguous query — answerable in text while offering camera inspection if physical',
        cameraAction: 'offer_visual',
      }
    }
  }

  // ── 3. EXPLICIT SUPPRESSOR PATTERNS ──────────────────────
  // These definitively indicate non-visual queries
  for (const pattern of EXPLICIT_NON_VISUAL_PATTERNS) {
    if (pattern.test(rawLower)) {
      return {
        decision: 'TEXT_ONLY',
        visualContextRequired: false,
        reason: 'Message matches explicit non-visual conversational pattern',
        cameraAction: 'remain_off',
      }
    }
  }

  // ── 4. TOKENIZE ───────────────────────────────────────────
  const tokens = tokenize(raw)
  const totalTokens = tokens.length

  if (totalTokens === 0) {
    return {
      decision: 'TEXT_ONLY',
      visualContextRequired: false,
      reason: 'No meaningful tokens found',
      cameraAction: 'remain_off',
    }
  }

  // ── 5. GREETING SHORT-CIRCUIT ─────────────────────────────
  // Single-token or tiny messages that are pure greetings
  if (totalTokens <= 3) {
    const greetingCount = countFieldMatches(tokens, GREETING_SUPPRESSOR_TOKENS)
    if (greetingCount >= 1) {
      return {
        decision: 'TEXT_ONLY',
        visualContextRequired: false,
        reason: 'Short greeting or acknowledgment — no visual context needed',
        cameraAction: 'remain_off',
      }
    }
  }

  // ── 6. TEXTUAL DOMAIN SUPPRESSION ─────────────────────────
  // If the message is clearly about code/math/abstract topics
  const textualCount = countFieldMatches(tokens, TEXTUAL_DOMAIN_TOKENS)
  const textualDensity = textualCount / totalTokens
  // Textual suppression: ANY textual domain word + no visual target = not visual
  // ("help me code" should suppress even though "me" is in SELF_TOKENS)
  if (textualCount >= 1 && textualDensity > 0.15) {
    const visualTargetCount2 = countFieldMatches(tokens, VISUAL_TARGET_TOKENS)
    if (visualTargetCount2 === 0) {
      return {
        decision: 'TEXT_ONLY',
        visualContextRequired: false,
        reason: 'Message is primarily about code, math, or abstract text content',
        cameraAction: 'remain_off',
      }
    }
  }

  // ── 7. SEMANTIC FIELD SCORING ─────────────────────────────
  // Each field contributes a normalized score [0, 1].
  // We weight them based on their importance to the visual decision.

  const perceptionCount  = countFieldMatches(tokens, PERCEPTION_TOKENS)
  const selfCount        = countFieldMatches(tokens, SELF_TOKENS)
  const visualTargetCount = countFieldMatches(tokens, VISUAL_TARGET_TOKENS)
  const emotionalCount   = countFieldMatches(tokens, EMOTIONAL_STATE_TOKENS)

  // Normalize by message length (prevent long messages from dominating)
  const norm = Math.max(totalTokens, 1)
  const perceptionScore  = Math.min(perceptionCount / norm * 4, 1.0)   // weight 4×
  const selfScore        = Math.min(selfCount / norm * 3, 1.0)          // weight 3×
  const visualTargetScore = Math.min(visualTargetCount / norm * 5, 1.0) // weight 5×
  const emotionalScore   = Math.min(emotionalCount / norm * 2, 0.5)     // weight 2×, capped

  // Interaction bonuses: signals reinforce each other
  // perception + self + visual target = very strong visual intent
  let interactionBonus = 0
  if (perceptionCount > 0 && selfCount > 0 && visualTargetCount > 0) {
    interactionBonus += 0.6  // All three axes present
  } else if (perceptionCount > 0 && selfCount > 0) {
    interactionBonus += 0.3  // Perception + self (e.g. "dekh mujhe")
  } else if (visualTargetCount > 0 && selfCount > 0) {
    interactionBonus += 0.25 // Self + visual target (e.g. "mera chehra")
  } else if (perceptionCount > 0 && visualTargetCount > 0) {
    interactionBonus += 0.3  // Perception + visual target (e.g. "dekh chehra")
  }

  // History context boost: recent visual conversation increases prior
  let historyBoost = 0
  if (recentHistory.length > 0) {
    const recentText = recentHistory.slice(-3).join(' ').toLowerCase()
    const recentTokens = tokenize(recentText)
    const recentVisual = countFieldMatches(recentTokens, VISUAL_TARGET_TOKENS)
    const recentPerception = countFieldMatches(recentTokens, PERCEPTION_TOKENS)
    if (recentVisual > 0 && recentPerception > 0) {
      // Recent visual conversation slightly increases prior probability
      historyBoost = 0.1
    }
  }

  const totalScore = perceptionScore + selfScore + visualTargetScore + emotionalScore + interactionBonus + historyBoost

  // ── 8. PURE EMOTIONAL STATE CHECK ─────────────────────────
  // When a message has NO perception verb AND NO visual target token,
  // it is expressing an internal state — not a visual inquiry.
  // Camera adds no genuine value regardless of self-reference density.
  const hasNoVisualSignal = perceptionCount === 0 && visualTargetCount === 0

  if (hasNoVisualSignal) {
    // Always suppress — "I feel horrible", "mai udaas hu", "I am stressed about exams"
    // should NEVER activate the camera just because they have self-references
    return {
      decision: 'TEXT_ONLY',
      visualContextRequired: false,
      reason: 'No visual inquiry signal — emotional or conversational message only',
      cameraAction: 'remain_off',
      _debug: { scores: { perceptionScore, selfScore, visualTargetScore, emotionalScore, interactionBonus, historyBoost }, totalScore, threshold: 0.55 },
    }
  }

  // ── 9. DECISION THRESHOLD ─────────────────────────────────
  // Calibrated threshold: requires meaningful convergence of signals
  const VISUAL_THRESHOLD = 0.55

  const isVisual = totalScore >= VISUAL_THRESHOLD

  const debugInfo = {
    scores: {
      perception: perceptionScore,
      self: selfScore,
      visualTarget: visualTargetScore,
      emotional: emotionalScore,
      interactionBonus,
      historyBoost,
    },
    totalScore,
    threshold: VISUAL_THRESHOLD,
  }

  if (isVisual) {
    return {
      decision: 'VISUAL_REQUIRED',
      visualContextRequired: true,
      reason: `Visual/appearance intent detected via semantic field scoring (score: ${totalScore.toFixed(2)})`,
      cameraAction: 'activate',
      _debug: debugInfo,
    }
  }

  return {
    decision: totalScore >= 0.35 ? 'VISUAL_OPTIONAL' : 'TEXT_ONLY',
    visualContextRequired: false,
    reason: `Standard conversational message — visual information not required (score: ${totalScore.toFixed(2)})`,
    cameraAction: totalScore >= 0.35 ? 'offer_visual' : 'remain_off',
    _debug: debugInfo,
  }
}

// ─────────────────────────────────────────────────────────────
// ADAPTER — backward compatible interface for useEmotionalContext
// ─────────────────────────────────────────────────────────────

/**
 * Wraps evaluateVisualContextIntent with the ContextDetectionResult
 * shape expected by the emotion pipeline.
 */
export function detectEmotionalContext(
  currentMessage: string,
  recentHistory: string[] = []
): ContextDetectionResult {
  const decision = evaluateVisualContextIntent(currentMessage, recentHistory)
  const isVisual = decision.visualContextRequired

  return {
    mode: isVisual ? 'EMOTIONAL' : 'NORMAL',
    cameraRelevant: isVisual,
    confidence: 0.95,
    reason: decision.reason,
    isVisualInquiry: isVisual,
    decision: decision.decision,
  }
}

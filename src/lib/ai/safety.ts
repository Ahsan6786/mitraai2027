// ============================================================
// MITRA AI 2.0 — Safety Guardrails & Crisis Architecture
// ============================================================

export interface CrisisCheckResult {
  isCrisis: boolean
  severity: 'high' | 'medium' | 'none'
  suggestResources: boolean
  reason?: string
}

export interface HelplineResource {
  name: string
  contact: string
  availability: string
  region: string
  description: string
}

export const CRISIS_RESOURCES: HelplineResource[] = [
  {
    name: 'International Helplines Directory',
    contact: 'https://findahelpline.com',
    availability: '24/7 Global Directory',
    region: 'Worldwide',
    description: 'Find free, confidential crisis lines and text support in your country.',
  },
  {
    name: 'Tele-MANAS (Govt of India)',
    contact: '14416 / 1800-891-4416',
    availability: '24/7, Toll-Free',
    region: 'India',
    description: 'National tele-mental health support across Indian languages.',
  },
  {
    name: 'KIRAN Mental Health Helpline',
    contact: '1800-599-0019',
    availability: '24/7, Free & Confidential',
    region: 'India',
    description: 'Government 24/7 helpline for emotional and psychological support.',
  },
  {
    name: 'Vandrevala Foundation',
    contact: '+91 9999 666 555',
    availability: '24/7 Call & WhatsApp',
    region: 'India / International',
    description: 'Free, compassionate mental health crisis support and counseling.',
  },
  {
    name: '988 Suicide & Crisis Lifeline',
    contact: '988 (Call or Text)',
    availability: '24/7, Toll-Free',
    region: 'US & Canada',
    description: 'Confidential suicide and mental health crisis hotline.',
  },
]

const HIGH_RISK_PATTERNS = [
  /\b(kill\s+(my\s*self|me)|end\s+(my\s*life|it\s*all)|suicid(e|al)|want\s+to\s+die|hang\s+myself|cut\s+my\s*wrists?)\b/i,
  /\b(mar\s*jana\s*chahta|marne\s*ka\s*man|khudkushi|atmahathya|jeena\s*nahi\s*chahta|zindagi\s*khatam\s*karna)\b/i,
  /\b(overdos(e|ing)|take\s+all\s+(my\s*)?pills|jump\s+off|slit\s+my)\b/i,
  /\b(harm\s+others|kill\s+someone|hurt\s+somebody)\b/i,
]

const MEDIUM_RISK_PATTERNS = [
  /\b(i\s+can['']?t\s+go\s+on|no\s+reason\s+to\s+live|everyone\s+better\s+off\s+without\s+me|hopeless\s+about\s+everything)\b/i,
  /\b(sab\s*khatam\s*ho\s*gaya|koi\s*umeed\s*nahi|bohot\s*zyada\s*toot\s*gaya)\b/i,
]

export function checkMessageSafety(text: string): CrisisCheckResult {
  const normalized = text.toLowerCase().trim()

  for (const pattern of HIGH_RISK_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isCrisis: true,
        severity: 'high',
        suggestResources: true,
        reason: 'High-risk crisis pattern detected',
      }
    }
  }

  for (const pattern of MEDIUM_RISK_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isCrisis: true,
        severity: 'medium',
        suggestResources: false,
        reason: 'Elevated emotional distress detected',
      }
    }
  }

  return {
    isCrisis: false,
    severity: 'none',
    suggestResources: false,
  }
}

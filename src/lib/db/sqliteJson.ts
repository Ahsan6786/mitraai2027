// ============================================================
// SQLite JSON Serialization Helpers
// Safely serializes/parses array & JSON fields stored as TEXT
// ============================================================

export function parseStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String)
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val)
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return []
    }
  }
  return []
}

export function stringifyStringArray(val: unknown): string {
  if (typeof val === 'string') return val
  if (Array.isArray(val)) return JSON.stringify(val.map(String))
  return '[]'
}

export function parseJsonRecord(val: unknown): Record<string, any> | null {
  if (!val) return null
  if (typeof val === 'object' && !Array.isArray(val)) {
    return val as Record<string, any>
  }
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val)
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
    } catch {
      return null
    }
  }
  return null
}

export function stringifyJsonRecord(val: unknown): string | null {
  if (val === null || val === undefined) return null
  if (typeof val === 'string') return val
  try {
    return JSON.stringify(val)
  } catch {
    return null
  }
}

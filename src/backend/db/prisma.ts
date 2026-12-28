// ============================================================
// MITRA AI 2.0 — Backend Database Client (Prisma)
// Server-Only Prisma Instance
// ============================================================

import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

function resolveDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL?.trim()) {
    return process.env.DATABASE_URL.trim()
  }
  try {
    const envPath = path.join(process.cwd(), '.env')
    if (fs.existsSync(envPath)) {
      const raw = fs.readFileSync(envPath, 'utf8')
      const match = raw.match(/^\s*DATABASE_URL\s*=\s*(.+)\s*$/m)
      if (match?.[1]) {
        const cleaned = match[1].trim().replace(/^['"]|['"]$/g, '').trim()
        if (cleaned) {
          process.env.DATABASE_URL = cleaned
          return cleaned
        }
      }
    }
  } catch {
    // Ignore
  }
  return undefined
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  prismaUrl: string | undefined
}

const currentDatabaseUrl = resolveDatabaseUrl()

if (globalForPrisma.prisma && globalForPrisma.prismaUrl !== currentDatabaseUrl) {
  globalForPrisma.prisma.$disconnect().catch(() => {})
  globalForPrisma.prisma = undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(currentDatabaseUrl ? { datasources: { db: { url: currentDatabaseUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

// Enable SQLite WAL mode, foreign keys, and busy_timeout for safe concurrent access
const globalForPragmas = globalThis as unknown as { sqlitePragmasApplied?: boolean }
if (
  currentDatabaseUrl?.startsWith('file:') &&
  process.env.NEXT_PHASE !== 'phase-production-build' &&
  !globalForPragmas.sqlitePragmasApplied
) {
  globalForPragmas.sqlitePragmasApplied = true
  Promise.resolve()
    .then(async () => {
      await db.$queryRawUnsafe('PRAGMA journal_mode = WAL;')
      await db.$queryRawUnsafe('PRAGMA foreign_keys = ON;')
      await db.$queryRawUnsafe('PRAGMA busy_timeout = 5000;')
      await db.$queryRawUnsafe('PRAGMA synchronous = NORMAL;')
    })
    .catch((err) => {
      console.warn('[SQLITE PRAGMA INIT]', err)
    })
}

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
  globalForPrisma.prismaUrl = currentDatabaseUrl
}

export default db

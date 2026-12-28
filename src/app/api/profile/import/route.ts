// ============================================================
// MITRA AI 2.0 — Personal Profile Confirm & Save API
// POST /api/profile/import
// Idempotent Merging • Smart Deduplication • Safe Storage
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { parseJsonRecord } from '@/lib/db/sqliteJson'
import {
  ProfileSchema,
  profileToMemories,
  decodeAndValidateProfile,
  type ValidatedProfile,
} from '@/lib/profile/decoder'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session || !session.userId) {
      return NextResponse.json(
        { success: false, error: 'Authentication required. Please sign in to save your profile.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    let profile: ValidatedProfile | null = null

    // Accept either a decoded `profile` object or direct `encodedText`
    if (body.profile && typeof body.profile === 'object') {
      const validation = ProfileSchema.safeParse(body.profile)
      if (!validation.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'The submitted profile data format is invalid.',
            details: validation.error.flatten().fieldErrors,
          },
          { status: 422 }
        )
      }
      profile = validation.data
    } else if (body.encodedText && typeof body.encodedText === 'string') {
      const decodedResult = decodeAndValidateProfile(body.encodedText)
      if (!decodedResult.success || !decodedResult.profile) {
        return NextResponse.json(
          {
            success: false,
            error: decodedResult.error || 'Failed to decode profile.',
          },
          { status: 422 }
        )
      }
      profile = decodedResult.profile
    } else if (body.encodedResponse && typeof body.encodedResponse === 'string') {
      const decodedResult = decodeAndValidateProfile(body.encodedResponse)
      if (!decodedResult.success || !decodedResult.profile) {
        return NextResponse.json(
          {
            success: false,
            error: decodedResult.error || 'Failed to decode profile.',
          },
          { status: 422 }
        )
      }
      profile = decodedResult.profile
    } else {
      return NextResponse.json(
        {
          success: false,
          error: 'No valid profile data provided. Please preview before saving.',
        },
        { status: 400 }
      )
    }

    if (!profile) {
      return NextResponse.json(
        { success: false, error: 'Profile data is empty.' },
        { status: 400 }
      )
    }

    // Convert decoded profile to normal readable memories
    const candidates = profileToMemories(profile)
    if (candidates.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No profile entries to save. Please ensure at least one field is filled.',
        },
        { status: 422 }
      )
    }

    const SOURCE = 'user_imported_ai_profile'
    let importedCount = 0
    let updatedCount = 0

    // Fetch all existing memories for this user to deduplicate intelligently
    const existingMemories = await db.memory.findMany({
      where: { userId: session.userId },
    })

    // Store ONLY decoded normal text/JSON in database
    for (const candidate of candidates) {
      const normalizedCandidateContent = candidate.content.trim().toLowerCase()

      // 1. Exact match check
      const exactMatch = existingMemories.find(
        (m) =>
          m.memoryType === candidate.memoryType &&
          m.content.trim().toLowerCase() === normalizedCandidateContent
      )

      if (exactMatch) {
        await db.memory.update({
          where: { id: exactMatch.id },
          data: {
            importance: Math.max(exactMatch.importance, candidate.importance),
            confidence: 1.0,
            metadata: JSON.stringify({ source: SOURCE }),
            updatedAt: new Date(),
          },
        })
        updatedCount++
        continue
      }

      // 2. Prefix / key category match check (e.g., "User's name is...", "User's preferred pronouns:...")
      const keyPrefix = candidate.content.slice(0, Math.min(30, candidate.content.indexOf(':') > 0 ? candidate.content.indexOf(':') + 1 : 30)).toLowerCase()
      
      const categoryMatch = existingMemories.find(
        (m) =>
          m.memoryType === candidate.memoryType &&
          parseJsonRecord(m.metadata)?.source === SOURCE &&
          keyPrefix.length > 5 &&
          m.content.toLowerCase().startsWith(keyPrefix)
      )

      if (categoryMatch) {
        await db.memory.update({
          where: { id: categoryMatch.id },
          data: {
            content: candidate.content,
            importance: candidate.importance,
            confidence: 1.0,
            metadata: JSON.stringify({ source: SOURCE }),
            updatedAt: new Date(),
          },
        })
        updatedCount++
        continue
      }

      // 3. Create fresh memory candidate
      await db.memory.create({
        data: {
          userId: session.userId,
          content: candidate.content,
          memoryType: candidate.memoryType,
          importance: candidate.importance,
          confidence: 1.0,
          metadata: JSON.stringify({ source: SOURCE }),
        },
      })
      importedCount++
    }

    // If profile.name was provided, update UserProfile display name if currently empty or updated
    if (profile.name?.trim()) {
      try {
        const currentProfile = await db.userProfile.findUnique({
          where: { userId: session.userId },
        })
        if (currentProfile && (!currentProfile.displayName || currentProfile.displayName.trim() === '')) {
          await db.userProfile.update({
            where: { userId: session.userId },
            data: { displayName: profile.name.trim() },
          })
        }
      } catch (err) {
        console.warn('Could not update user display name:', err)
      }
    }

    // Fetch the complete updated list of memories directly from the database
    const allUserMemories = await db.memory.findMany({
      where: { userId: session.userId },
      orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        memoryType: true,
        content: true,
        importance: true,
        confidence: true,
        createdAt: true,
        updatedAt: true,
        lastUsedAt: true,
      },
    })

    const totalProcessed = importedCount + updatedCount
    return NextResponse.json({
      success: true,
      imported: importedCount,
      updated: updatedCount,
      total: totalProcessed,
      count: allUserMemories.length,
      memories: allUserMemories,
      message: `Your AI profile has been saved successfully! Synced ${totalProcessed} attributes into Mitra's memory.`,
    })
  } catch (error) {
    console.error('[POST /api/profile/import ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Database save failed. Please try again.' },
      { status: 500 }
    )
  }
}

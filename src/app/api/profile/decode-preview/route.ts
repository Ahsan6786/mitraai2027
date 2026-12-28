// ============================================================
// MITRA AI 2.0 — Personal Profile Decode & Preview API
// POST /api/profile/decode-preview
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { decodeAndValidateProfile } from '@/lib/profile/decoder'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { encodedText } = body

    if (!encodedText || typeof encodedText !== 'string' || !encodedText.trim()) {
      return NextResponse.json(
        { success: false, error: 'Please enter or paste your encoded profile text.' },
        { status: 400 }
      )
    }

    const result = decodeAndValidateProfile(encodedText)
    if (!result.success || !result.profile) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Failed to decode and validate profile.',
        },
        { status: 422 }
      )
    }

    return NextResponse.json({
      success: true,
      profile: result.profile,
      message: 'Profile decoded successfully. Please review below.',
    })
  } catch (error) {
    console.error('[POST /api/profile/decode-preview ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'An unexpected server error occurred during decoding.' },
      { status: 500 }
    )
  }
}

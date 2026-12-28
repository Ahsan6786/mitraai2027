// ============================================================
// MITRA AI 2.0 — Memory Management & User Transparency API
// GET /api/memory, PATCH /api/memory, DELETE /api/memory
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

/**
 * GET: Retrieve all long-term memories and emotional timeline for the authenticated user
 */
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const [memories, emotionalEvents] = await Promise.all([
      db.memory.findMany({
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
      }),
      db.emotionalEvent.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: 'desc' },
        take: 30,
        select: {
          id: true,
          emotion: true,
          intensity: true,
          triggerContext: true,
          confidence: true,
          createdAt: true,
          lastReferencedAt: true,
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        memories,
        emotionalEvents,
      },
      memories, // Top-level convenience for client consumers
    })
  } catch (error) {
    console.error('[GET /api/memory ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve memories from database' },
      { status: 500 }
    )
  }
}

/**
 * PATCH: Update or correct a specific user memory
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { id, content, importance, memoryType } = body

    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Memory ID is required' },
        { status: 400 }
      )
    }

    // Verify ownership
    const existing = await db.memory.findFirst({
      where: { id, userId: session.userId },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Memory not found or unauthorized' },
        { status: 404 }
      )
    }

    const updated = await db.memory.update({
      where: { id },
      data: {
        ...(content && typeof content === 'string' ? { content: content.trim() } : {}),
        ...(typeof importance === 'number' ? { importance: Math.min(5, Math.max(1, importance)) } : {}),
        ...(memoryType ? { memoryType } : {}),
        confidence: 1.0, // User directly confirmed/edited it
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      data: updated,
    })
  } catch (error) {
    console.error('[PATCH /api/memory ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update memory' },
      { status: 500 }
    )
  }
}

/**
 * DELETE: Delete a specific memory or clear all user memories
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const memoryId = searchParams.get('id')
    const clearAll = searchParams.get('all') === 'true'

    if (clearAll) {
      await Promise.all([
        db.memory.deleteMany({ where: { userId: session.userId } }),
        db.emotionalEvent.deleteMany({ where: { userId: session.userId } }),
      ])
      return NextResponse.json({
        success: true,
        message: 'All memories and emotional history cleared successfully',
      })
    }

    if (!memoryId) {
      return NextResponse.json(
        { success: false, error: 'Memory ID or all=true query parameter is required' },
        { status: 400 }
      )
    }

    // Ownership check
    const existing = await db.memory.findFirst({
      where: { id: memoryId, userId: session.userId },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Memory not found or unauthorized' },
        { status: 404 }
      )
    }

    await db.memory.delete({
      where: { id: memoryId },
    })

    return NextResponse.json({
      success: true,
      message: 'Memory deleted successfully',
    })
  } catch (error) {
    console.error('[DELETE /api/memory ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete memory' },
      { status: 500 }
    )
  }
}

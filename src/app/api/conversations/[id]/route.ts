// ============================================================
// MITRA AI 2.0 — Individual Conversation API Route
// GET, PATCH, DELETE /api/conversations/[id]
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { parseJsonRecord } from '@/lib/db/sqliteJson'

export const dynamic = 'force-dynamic'

// ── GET: Fetch conversation messages ───────────────────────
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { id } = await params

    const conversation = await db.conversation.findFirst({
      where: { id, userId: session.userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            conversationId: true,
            role: true,
            content: true,
            createdAt: true,
            metadata: true,
          },
        },
      },
    })

    if (!conversation) {
      return NextResponse.json(
        { success: false, error: 'Conversation not found or unauthorized' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        conversation: {
          id: conversation.id,
          title: conversation.title,
          createdAt: conversation.createdAt.toISOString(),
          updatedAt: conversation.updatedAt.toISOString(),
          lastMessageAt: conversation.lastMessageAt.toISOString(),
        },
        messages: conversation.messages.map((m) => ({
          id: m.id,
          conversationId: m.conversationId,
          role: m.role,
          content: m.content,
          createdAt: m.createdAt.toISOString(),
          metadata: parseJsonRecord(m.metadata),
        })),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[GET CONVERSATION DETAIL ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch conversation details' },
      { status: 500 }
    )
  }
}

// ── PATCH: Rename conversation title ───────────────────────
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json().catch(() => ({}))
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 100) : ''

    if (!title) {
      return NextResponse.json(
        { success: false, error: 'Title cannot be empty' },
        { status: 400 }
      )
    }

    const existing = await db.conversation.findFirst({
      where: { id, userId: session.userId },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Conversation not found or unauthorized' },
        { status: 404 }
      )
    }

    const updated = await db.conversation.update({
      where: { id },
      data: { title },
    })

    return NextResponse.json(
      { success: true, conversation: { id: updated.id, title: updated.title } },
      { status: 200 }
    )
  } catch (error) {
    console.error('[RENAME CONVERSATION ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update conversation title' },
      { status: 500 }
    )
  }
}

// ── DELETE: Delete conversation and all messages ───────────
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { id } = await params

    const existing = await db.conversation.findFirst({
      where: { id, userId: session.userId },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Conversation not found or unauthorized' },
        { status: 404 }
      )
    }

    await db.conversation.delete({
      where: { id },
    })

    return NextResponse.json(
      { success: true, message: 'Conversation deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('[DELETE CONVERSATION ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete conversation' },
      { status: 500 }
    )
  }
}

// ============================================================
// MITRA AI 2.0 — Conversations API Route
// GET /api/conversations & POST /api/conversations
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// ── GET: List user conversations ───────────────────────────
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '30', 10), 1), 100)

    const conversations = await db.conversation.findMany({
      where: { userId: session.userId },
      orderBy: { lastMessageAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        lastMessageAt: true,
        _count: {
          select: { messages: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            content: true,
            role: true,
            createdAt: true,
          },
        },
      },
    })

    const formatted = conversations.map((c) => ({
      id: c.id,
      title: c.title,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
      lastMessageAt: c.lastMessageAt.toISOString(),
      messageCount: c._count.messages,
      lastMessage: c.messages[0]?.content
        ? c.messages[0].content.slice(0, 80) + (c.messages[0].content.length > 80 ? '...' : '')
        : '',
    }))

    return NextResponse.json({ success: true, conversations: formatted }, { status: 200 })
  } catch (error) {
    console.error('[GET CONVERSATIONS ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch conversations' },
      { status: 500 }
    )
  }
}

// ── POST: Create new empty conversation ────────────────────
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json().catch(() => ({}))
    const title = typeof body.title === 'string' && body.title.trim()
      ? body.title.trim().slice(0, 100)
      : 'New Conversation'

    const conversation = await db.conversation.create({
      data: {
        userId: session.userId,
        title,
      },
    })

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
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[CREATE CONVERSATION ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create conversation' },
      { status: 500 }
    )
  }
}

// ============================================================
// MITRA AI 2.0 — RBAC Middleware
// ============================================================
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/talk-to-mitra/:path*',
    '/mitra-access/:path*',
    '/mitra-access',
    '/leaderboard/:path*',
    '/leaderboard',
    '/settings/:path*',
    '/settings',
    '/onboarding/:path*',
    '/onboarding',
    '/counsellor/:path*',
    '/admin/:path*',
    '/login',
    '/signup',
  ],
}
